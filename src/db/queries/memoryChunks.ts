import { Client } from 'pg';
import { MemoryChunkDraft } from '../../types/memory';

export async function upsertMemoryChunks(client: Client, chunks: MemoryChunkDraft[]) {
  if (chunks.length === 0) return;

  // Parâmetros para cada chunk: event_id, chunk_index, chunk_text, chunk_hash, pinecone_id, model, dim
  const values: any[] = [];
  const placeholders: string[] = [];
  
  // Configurações padrão (Podem ser movidas para config/constants no futuro)
  const DEFAULT_MODEL = 'text-embedding-3-small';
  const DEFAULT_DIM = 1536;

  chunks.forEach((ch, i) => {
    const offset = i * 7; // Agora são 7 parâmetros
    placeholders.push(`($${offset + 1}, $${offset + 2}, $${offset + 3}, $${offset + 4}, $${offset + 5}, $${offset + 6}, $${offset + 7})`);
    values.push(
      ch.event_id, 
      ch.chunk_index, 
      ch.chunk_text, 
      ch.chunk_hash, 
      ch.pinecone_id,
      DEFAULT_MODEL,
      DEFAULT_DIM
    );
  });

  const query = `
    INSERT INTO memory_chunks 
      (event_id, chunk_index, chunk_text, chunk_hash, pinecone_id, embedding_model, embedding_dim)
    VALUES ${placeholders.join(', ')}
    ON CONFLICT (event_id, chunk_index)
    DO UPDATE SET
      chunk_text = EXCLUDED.chunk_text,
      chunk_hash = EXCLUDED.chunk_hash,
      pinecone_id = EXCLUDED.pinecone_id,
      embedding_model = EXCLUDED.embedding_model,
      embedding_dim = EXCLUDED.embedding_dim
  `;

  await client.query(query, values);
}


