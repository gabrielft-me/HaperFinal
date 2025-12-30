import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { Bindings } from './types/memory';
import { handleManualRun, handleChunkingTest } from './workers/manualRun';
import { runCanonizerPipeline } from './pipelines/buildEvents';
import { runChunkingPipeline } from './pipelines/buildChunks';
import { runIndexingPipeline } from './pipelines/indexVectors';
import { retrieve } from './retrieval';
import { getDbClient } from './db/client';
import { getQuickStats, getSystemStats } from './db/queries/stats';
import { getCheckpointsByWorker } from './db/queries/checkpoints';
import { handleChat } from './chat/handler';

const app = new Hono<{ Bindings: Bindings }>();

// Enable CORS for frontend
app.use('/*', cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}));

app.get('/health', (c) =>
  c.json({ ok: true, service: 'harper-worker', ts: Date.now() })
);
app.get('/test/chunking', handleChunkingTest);
app.post('/admin/run', handleManualRun);

app.post('/admin/chunk', async (c) => {
  try {
    await runChunkingPipeline(c.env);
    return c.json({ success: true, message: 'Chunking pipeline completed successfully' });
  } catch (e: any) {
    return c.json({ success: false, message: e.message }, 500);
  }
});

app.post('/admin/index', async (c) => {
  try {
    await runIndexingPipeline(c.env);
    return c.json({ success: true, message: 'Indexing pipeline completed successfully' });
  } catch (e: any) {
    return c.json({ success: false, message: e.message }, 500);
  }
});

// Stats endpoints
app.get('/admin/stats', async (c) => {
  const client = await getDbClient(c.env);
  try {
    const stats = await getSystemStats(client);
    return c.json(stats);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  } finally {
    await client.end();
  }
});

app.get('/admin/stats/quick', async (c) => {
  const client = await getDbClient(c.env);
  try {
    const stats = await getQuickStats(client);
    return c.json(stats);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  } finally {
    await client.end();
  }
});

app.get('/admin/checkpoints', async (c) => {
  const client = await getDbClient(c.env);
  const workerName = c.req.query('worker') || c.env.WORKER_NAME || 'canonizer-v1';
  try {
    const checkpoints = await getCheckpointsByWorker(client, workerName);
    return c.json(checkpoints);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  } finally {
    await client.end();
  }
});

// NOVA ROTA: Busca Vetorial
app.get('/search', async (c) => {
  const query = c.req.query('q');
  const companyId = c.req.query('company_id');

  if (!query) return c.json({ error: 'Missing query param "q"' }, 400);

  try {
    const filter = companyId ? { company_id: companyId } : undefined;
    const result = await retrieve(query, c.env, { filter });
    return c.json(result);
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Chat endpoint
app.post('/chat', handleChat);

export default {
  fetch: async (request: Request, env: Bindings, ctx: ExecutionContext) => {
    return app.fetch(request, env, ctx);
  },
  async scheduled(event: ScheduledEvent, env: Bindings, ctx: ExecutionContext) {
    ctx.waitUntil((async () => {

      console.log("Cron: 1. Canonizer");
      await runCanonizerPipeline(env);
      console.log("Cron: 2. Chunker");
      await runChunkingPipeline(env);
      console.log("Cron: 3. Indexer");
      await runIndexingPipeline(env);
    })());
  },
};
