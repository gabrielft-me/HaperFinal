import { Bindings } from '../types/memory';
import { getDbClient } from '../db/client';
import { generateEmbedding } from '../embeddings/providers/openai';
import { upsertToPinecone } from '../vectorstore/pinecone/upsert';

// Helper para limpar metadados (Pinecone rejeita null e objetos aninhados complexos)
function sanitizeMetadata(meta: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = {};
  
  for (const [key, val] of Object.entries(meta)) {
    if (val === null || val === undefined) {
      // Opção A: Ignorar campo nulo (comentado)
      // continue;
      
      // Opção B: Converter para string vazia (Melhor para filtros "is empty")
      clean[key] = "";
    } else if (typeof val === 'object' && !Array.isArray(val)) {
      // Pinecone não aceita objetos aninhados, então convertemos para JSON string
      clean[key] = JSON.stringify(val);
    } else {
      // Números, Strings, Booleanos e Arrays de String passam direto
      clean[key] = val;
    }
  }
  return clean;
}

export async function runIndexingPipeline(env: Bindings) {
  if (!env.OPENAI_API_KEY || !env.PINECONE_API_KEY || !env.PINECONE_INDEX_HOST) {
    console.error("Missing API keys for indexing. Skipping...");
    return;
  }

  const client = await getDbClient(env);
  
  try {
    const res = await client.query(`
      SELECT 
        c.*, 
        e.metadata as event_metadata, 
        e.company_id,
        e.event_type,
        e.occurred_at,
        e.title
      FROM memory_chunks c
      JOIN memory_events e ON c.event_id = e.id
      WHERE c.indexed_at IS NULL
      LIMIT 100
    `);

    if (res.rows.length === 0) {
      console.log("No chunks to index.");
      return;
    }

    console.log(`Indexing ${res.rows.length} chunks...`);

    for (const row of res.rows) {
      const vector = await generateEmbedding(row.chunk_text, env.OPENAI_API_KEY);
      const dateVal = row.occurred_at ? Math.floor(new Date(row.occurred_at).getTime() / 1000) : null;

      const rawMetadata = {
        ...row.event_metadata,
        company_id: row.company_id || '',
        event_type: row.event_type,
        occurred_at: dateVal, // Se for null, o sanitizer vai lidar
        title: row.title,
        chunk_index: row.chunk_index,
        event_id: String(row.event_id),
        text: row.chunk_text
      };

      // Limpeza crítica para o Pinecone
      const safeMetadata = sanitizeMetadata(rawMetadata);

      await upsertToPinecone([{
        id: row.pinecone_id,
        values: vector,
        metadata: safeMetadata
      }], env.PINECONE_API_KEY, env.PINECONE_INDEX_HOST);

      await client.query(
        `UPDATE memory_chunks SET indexed_at = NOW() WHERE id = $1`,
        [row.id]
      );
    }

    console.log("Indexing completed.");

  } catch (e: any) {
    console.error(`Indexing Error: ${e.message}`);
    throw e;
  } finally {
    await client.end();
  }
}
