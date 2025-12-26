import { Client } from 'pg';

export interface SystemStats {
  total_events: number;
  total_chunks: number;
  indexed_chunks: number;
  pending_chunks: number;
  events_by_type: Record<string, number>;
  recent_activity: {
    events_last_24h: number;
    chunks_last_24h: number;
    indexed_last_24h: number;
  };
}

/**
 * Get comprehensive system statistics
 */
export async function getSystemStats(client: Client): Promise<SystemStats> {
  // Total events
  const eventsResult = await client.query(
    'SELECT COUNT(*) as count FROM memory_events'
  );
  const total_events = parseInt(eventsResult.rows[0]?.count || '0');

  // Total chunks
  const chunksResult = await client.query(
    'SELECT COUNT(*) as count FROM memory_chunks'
  );
  const total_chunks = parseInt(chunksResult.rows[0]?.count || '0');

  // Indexed chunks (have indexed_at timestamp)
  const indexedResult = await client.query(
    'SELECT COUNT(*) as count FROM memory_chunks WHERE indexed_at IS NOT NULL'
  );
  const indexed_chunks = parseInt(indexedResult.rows[0]?.count || '0');

  // Pending chunks (not yet indexed)
  const pending_chunks = total_chunks - indexed_chunks;

  // Events by type
  const eventsByTypeResult = await client.query(`
    SELECT event_type, COUNT(*) as count
    FROM memory_events
    GROUP BY event_type
    ORDER BY count DESC
  `);

  const events_by_type: Record<string, number> = {};
  for (const row of eventsByTypeResult.rows) {
    events_by_type[row.event_type] = parseInt(row.count);
  }

  // Recent activity (last 24 hours)
  const eventsLast24h = await client.query(`
    SELECT COUNT(*) as count
    FROM memory_events
    WHERE created_at >= NOW() - INTERVAL '24 hours'
  `);
  const events_last_24h = parseInt(eventsLast24h.rows[0]?.count || '0');

  const chunksLast24h = await client.query(`
    SELECT COUNT(*) as count
    FROM memory_chunks
    WHERE created_at >= NOW() - INTERVAL '24 hours'
  `);
  const chunks_last_24h = parseInt(chunksLast24h.rows[0]?.count || '0');

  const indexedLast24h = await client.query(`
    SELECT COUNT(*) as count
    FROM memory_chunks
    WHERE indexed_at >= NOW() - INTERVAL '24 hours'
  `);
  const indexed_last_24h = parseInt(indexedLast24h.rows[0]?.count || '0');

  return {
    total_events,
    total_chunks,
    indexed_chunks,
    pending_chunks,
    events_by_type,
    recent_activity: {
      events_last_24h,
      chunks_last_24h,
      indexed_last_24h,
    },
  };
}

/**
 * Get quick stats for dashboard (lighter query)
 */
export async function getQuickStats(client: Client) {
  const result = await client.query(`
    SELECT
      (SELECT COUNT(*) FROM memory_events) as total_events,
      (SELECT COUNT(*) FROM memory_chunks) as total_chunks,
      (SELECT COUNT(*) FROM memory_chunks WHERE indexed_at IS NOT NULL) as indexed_chunks
  `);

  const row = result.rows[0];

  return {
    total_events: parseInt(row?.total_events || '0'),
    total_chunks: parseInt(row?.total_chunks || '0'),
    indexed_chunks: parseInt(row?.indexed_chunks || '0'),
    pending_chunks: parseInt(row?.total_chunks || '0') - parseInt(row?.indexed_chunks || '0'),
  };
}
