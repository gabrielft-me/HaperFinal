import { Client } from 'pg';

export type Checkpoint = {
  ts: string; // ISO date string
  id: string; // BigInt as string
};

export async function getCheckpoint(client: Client, workerName: string, sourceTable: string): Promise<Checkpoint> {
  const res = await client.query(
    `SELECT cursor_value_ts, cursor_value_id FROM worker_checkpoints WHERE worker_name = $1 AND source_table = $2`,
    [workerName, sourceTable]
  );
  
  if (res.rows.length === 0) {
    return { ts: new Date(0).toISOString(), id: '0' };
  }

  return {
    ts: res.rows[0].cursor_value_ts ? new Date(res.rows[0].cursor_value_ts).toISOString() : new Date(0).toISOString(),
    id: res.rows[0].cursor_value_id ? String(res.rows[0].cursor_value_id) : '0'
  };
}

export async function setCheckpoint(client: Client, workerName: string, sourceTable: string, checkpoint: Checkpoint) {
  await client.query(`
    INSERT INTO worker_checkpoints (worker_name, source_table, cursor_value_ts, cursor_value_id, updated_at)
    VALUES ($1, $2, $3, $4, NOW())
    ON CONFLICT (worker_name, source_table)
    DO UPDATE SET 
      cursor_value_ts = EXCLUDED.cursor_value_ts, 
      cursor_value_id = EXCLUDED.cursor_value_id,
      updated_at = NOW()
  `, [workerName, sourceTable, checkpoint.ts, checkpoint.id]);
}