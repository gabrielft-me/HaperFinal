import { Hono } from 'hono';
import { Bindings, MemoryEventRow } from './types/memory';
import { handleManualRun } from './workers/manualRun';
import { runCanonizerPipeline } from './pipelines/buildEvents';
import { chunkEvent } from './chunking';
import { getDbClient } from './db/client';

const app = new Hono<{ Bindings: Bindings }>();

// Health Check
app.get('/health', (c) => c.text('OK'));

// Rota de Teste com Dados Reais
app.get('/test/chunking', async (c) => {
  const client = await getDbClient(c.env);
  const results: any = {};

  try {
    // Busca 1 exemplo de cada tipo interessante
    const typesToTest = ['email', 'phone_call', 'quote_update', 'company_update'];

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
            preview: ch.chunk_text.slice(0, 150) + '...', // Preview do começo
            full_text: ch.chunk_text
          }))
        };
      } else {
        results[type] = 'No events found in DB';
      }
    }

    return c.json(results);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  } finally {
    await client.end();
  }
});

// Admin Trigger (Manual Backfill)
app.post('/admin/run', handleManualRun);

export default {
  fetch: app.fetch,
  
  // Cron Trigger
  async scheduled(event: ScheduledEvent, env: Bindings, ctx: ExecutionContext) {
    ctx.waitUntil(runCanonizerPipeline(env));
  },
};
