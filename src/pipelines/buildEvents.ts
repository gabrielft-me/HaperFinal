import { Client } from 'pg';
import { Bindings } from '../types/memory';
import { getDbClient } from '../db/client';
import { processSourceTable } from '../extract/cursor';
import { SOURCES } from '../extract/sources/index';

export async function runCanonizerPipeline(env: Bindings): Promise<number> {
  const client = await getDbClient(env);

  const workerName = env.WORKER_NAME || 'canonizer-v1';
  const batchSize = parseInt(env.BATCH_SIZE || '100');
  let totalProcessed = 0;

  try {
    // Sequentially process each source
    for (const source of SOURCES) {
      const processed = await processSourceTable(client, workerName, source, batchSize);
      totalProcessed += processed;
    }
  } finally {
    await client.end();
  }

  return totalProcessed;
}
