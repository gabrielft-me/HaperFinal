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
) {
  console.log(`Processing ${source.tableName}...`);

  // 1. Get Checkpoint
  const lastCursor = await getCheckpoint(client, workerName, source.tableName);

  // 2. Fetch Batch
  // We explicitly select the cursor value alias to ensure ordering consistency
  const query = `
    SELECT *, COALESCE(${source.cursorField}, created_at) as _cursor_val
    FROM ${source.realTableName}
    WHERE COALESCE(${source.cursorField}, created_at) > $1
    ORDER BY _cursor_val ASC
    LIMIT $2
  `;

  const res = await client.query(query, [lastCursor, batchSize]);

  if (res.rows.length === 0) {
    console.log(`No new rows for ${source.tableName}.`);
    return;
  }

  let maxCursor = lastCursor;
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
    const rowCursorDate = new Date(row._cursor_val).toISOString();
    if (rowCursorDate > maxCursor) maxCursor = rowCursorDate;
    processedCount++;
  }

  // 4. Save Checkpoint
  await setCheckpoint(client, workerName, source.tableName, maxCursor);
  console.log(`Processed ${processedCount} rows for ${source.tableName}. New cursor: ${maxCursor}`);
}
