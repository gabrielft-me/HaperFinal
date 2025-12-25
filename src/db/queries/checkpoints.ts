import { Client } from 'pg';

export async function getCheckpoint(client: Client, workerName: string, sourceTable: string): Promise<string> {
  const res = await client.query(
    `SELECT cursor_value_ts FROM worker_checkpoints WHERE worker_name = $1 AND source_table = $2`,
    [workerName, sourceTable]
  );
  // Default to epoch 0 if no checkpoint
  return res.rows[0]?.cursor_value_ts || new Date(0).toISOString();
}

export async function setCheckpoint(client: Client, workerName: string, sourceTable: string, cursorValue: string) {
  await client.query(`
    INSERT INTO worker_checkpoints (worker_name, source_table, cursor_value_ts, updated_at)
    VALUES ($1, $2, $3, NOW())
    ON CONFLICT (worker_name, source_table)
    DO UPDATE SET cursor_value_ts = EXCLUDED.cursor_value_ts, updated_at = NOW()
  `, [workerName, sourceTable, cursorValue]);
}
