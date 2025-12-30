import { Client } from 'pg';
import { CanonicalEvent } from '../types/memory';
import { generateContentHash } from '../canon/hash';
import { getCheckpoint, setCheckpoint } from '../db/queries/checkpoints';
import { upsertMemoryEvent } from '../db/queries/memoryEvents';

// Define como processar uma tabela fonte
export interface SourceDefinition {
  tableName: string;      // Logical name (key in checkpoint)
  realTableName: string;  // SQL name (e.g. "Phone_calls_events")
  cursorField: string;    // 'updated_at', 'completed_at', etc.
  mapper: (row: any) => CanonicalEvent;
}

export async function processSourceTable(
  client: Client,
  workerName: string,
  source: SourceDefinition,
  batchSize: number
): Promise<number> {
  console.log(`Processing ${source.tableName}...`);

  // 1. Get Checkpoint (Composite: Time + ID)
  const cursor = await getCheckpoint(client, workerName, source.tableName);

  // 2. Fetch Batch using Composite Cursor Logic
  // (updated_at > last_ts) OR (updated_at = last_ts AND id > last_id)
  const query = `
    SELECT *, COALESCE(${source.cursorField}, created_at) as _cursor_val
    FROM ${source.realTableName}
    WHERE (
      COALESCE(${source.cursorField}, created_at) > $1
    ) OR (
      COALESCE(${source.cursorField}, created_at) = $1 AND id > $2
    )
    ORDER BY COALESCE(${source.cursorField}, created_at) ASC, id ASC
    LIMIT $3
  `;

  // Note: We assume 'id' column exists in source table.
  const res = await client.query(query, [cursor.ts, cursor.id, batchSize]);

  if (res.rows.length === 0) {
    console.log(`No new rows for ${source.tableName}.`);
    return 0;
  }

  let maxTs = cursor.ts;
  let maxId = cursor.id;
  let processedCount = 0;

  // 3. Process Batch
  for (const row of res.rows) {
    // Map to canonical format
    const event = source.mapper(row);
    
    // Generate Hash
    const contentHash = await generateContentHash(event);

    // Upsert
    await upsertMemoryEvent(client, event, contentHash);

    // Update local cursor tracker
    const rowTs = new Date(row._cursor_val).toISOString();
    const rowId = String(row.id);
    
    // Sempre avançamos. Como estamos ordenados, o último do loop é o maior.
    maxTs = rowTs;
    maxId = rowId;
    processedCount++;
  }

  // 4. Save Checkpoint
  await setCheckpoint(client, workerName, source.tableName, { ts: maxTs, id: maxId });
  console.log(`Processed ${processedCount} rows for ${source.tableName}. New cursor: ${maxTs} / ID: ${maxId}`);

  return processedCount;
}