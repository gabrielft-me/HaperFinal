import { Context } from 'hono';
import { Bindings, MemoryEventRow } from '../types/memory';
import { runCanonizerPipeline } from '../pipelines/buildEvents';
import { getDbClient } from '../db/client';
import { chunkEvent } from '../chunking';

export async function handleManualRun(c: Context<{ Bindings: Bindings }>) {
  try {
    const processed = await runCanonizerPipeline(c.env);
    return c.json({
      success: true,
      message: 'Canonizer pipeline completed successfully',
      processed
    });
  } catch (e: any) {
    console.error(e);
    return c.json({ success: false, message: e.message }, 500);
  }
}

export async function handleChunkingTest(c: Context<{ Bindings: Bindings }>) {
  const client = await getDbClient(c.env);
  const results: any = {};

  try {
    const typesToTest = ['email', 'phone_call', 'quote_update', 'company_update', 'email_log', 'phone_call_events'];

    for (const type of typesToTest) {
      const res = await client.query(`
        SELECT * FROM memory_events 
        WHERE event_type = $1 
        ORDER BY created_at DESC 
        LIMIT 1
      `, [type]);

      if (res.rows.length > 0) {
        const event = res.rows[0] as MemoryEventRow;
        const chunks = await chunkEvent(event);
        
        results[type] = {
          original_length: event.text_canonical.length,
          chunks_count: chunks.length,
          chunks: chunks.map(ch => ({
            index: ch.chunk_index,
            size: ch.chunk_text.length,
            preview: ch.chunk_text.slice(0, 150) + '...',
            full_text: ch.chunk_text
          }))
        };
      }
    }

    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  } finally {
    await client.end();
  }
}
