import { Bindings, MemoryEventRow } from '../types/memory';
import { getDbClient } from '../db/client';
import { getCheckpoint, setCheckpoint } from '../db/queries/checkpoints';
import { upsertMemoryChunks } from '../db/queries/memoryChunks';
import { chunkEvent } from '../chunking';

export async function runChunkingPipeline(env: Bindings) {
  const client = await getDbClient(env);
  const workerName = 'chunker-v1';
  const sourceTable = 'memory_events';
  const batchSize = parseInt(env.BATCH_SIZE || '50');

  try {
    console.log(`Starting chunking pipeline...`);

    // 1. Ler Checkpoint Composto
    const cursor = await getCheckpoint(client, workerName, sourceTable);

    // 2. Buscar eventos (Composite Cursor)
    const query = `
      SELECT * FROM memory_events
      WHERE (updated_at > $1) OR (updated_at = $1 AND id > $2)
      ORDER BY updated_at ASC, id ASC
      LIMIT $3
    `;

    const res = await client.query(query, [cursor.ts, cursor.id, batchSize]);

    if (res.rows.length === 0) {
      console.log(`No new events to chunk.`);
      return;
    }

    let maxTs = cursor.ts;
    let maxId = cursor.id;
    let processedCount = 0;

    // 3. Processar cada evento
    for (const row of res.rows) {
      const event = row as MemoryEventRow;
      
      const drafts = await chunkEvent(event);
      await upsertMemoryChunks(client, drafts);

      // Atualiza cursor local
      maxTs = new Date(event.updated_at || new Date()).toISOString();
      maxId = String(event.id);
      
      processedCount++;
    }

    // 4. Salvar Checkpoint
    await setCheckpoint(client, workerName, sourceTable, { ts: maxTs, id: maxId });
    console.log(`Chunked ${processedCount} events. New cursor: ${maxTs} / ID: ${maxId}`);

  } finally {
    await client.end();
  }
}