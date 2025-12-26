import { Client } from 'pg';
import { MemoryChunkDraft } from '../../types/memory';

export const MemoryChunksRepo = {
  async upsertBatch(client: Client, chunks: MemoryChunkDraft[]) {
    if (chunks.length === 0) return;

    const values: any[] = [];
    const placeholders: string[] = [];
    
    // Configurações padrão
    const DEFAULT_MODEL = 'text-embedding-3-large';
    const DEFAULT_DIM = 3072;

    chunks.forEach((ch, i) => {
      const offset = i * 7;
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
  },

  async findPendingIndexing(client: Client, limit: number) {
    // Busca dados com join para ter contexto completo
    return client.query(`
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
      LIMIT $1
    `, [limit]);
  },

  async markIndexed(client: Client, chunkIds: string[]) {
    if (chunkIds.length === 0) return;
    // Usando ANY para update em lote
    await client.query(
      `UPDATE memory_chunks SET indexed_at = NOW() WHERE id = ANY($1::bigint[])`,
      [chunkIds]
    );
  }
};
