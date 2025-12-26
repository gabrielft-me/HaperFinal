import { Hono } from 'hono';
import { Bindings } from './types/memory';
import { handleManualRun, handleChunkingTest } from './workers/manualRun';
import { runCanonizerPipeline } from './pipelines/buildEvents';
import { runChunkingPipeline } from './pipelines/buildChunks';
import { runIndexingPipeline } from './pipelines/indexVectors'; // Import novo

const app = new Hono<{ Bindings: Bindings }>();

// Health Check
app.get('/health', (c) => c.text('OK'));

// Testes e Admin
app.get('/test/chunking', handleChunkingTest);
app.post('/admin/run', handleManualRun);

// Rota dedicada para rodar só o chunking
app.post('/admin/chunk', async (c) => {
  try {
    await runChunkingPipeline(c.env);
    return c.json({ status: 'success', message: 'Chunking completed' });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

// Rota dedicada para Indexar (OpenAI -> Pinecone)
app.post('/admin/index', async (c) => {
  try {
    await runIndexingPipeline(c.env);
    return c.json({ status: 'success', message: 'Indexing batch completed' });
  } catch (e: any) {
    console.error(e);
    return c.json({ error: e.message }, 500);
  }
});

export default {
  fetch: app.fetch,
  
  // Cron Trigger (Sequência completa)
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

