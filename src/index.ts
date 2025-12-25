import { Hono } from 'hono';
import { Bindings } from './types/memory';
import { handleManualRun, handleChunkingTest } from './workers/manualRun';
import { runCanonizerPipeline } from './pipelines/buildEvents';
import { runChunkingPipeline } from './pipelines/buildChunks';

const app = new Hono<{ Bindings: Bindings }>();

// Health Check
app.get('/health', (c) => c.text('OK'));

// Testes e Admin
app.get('/test/chunking', handleChunkingTest);
app.post('/admin/run', handleManualRun);

// Rota dedicada para rodar só o chunking (útil se quiser separar cron jobs no futuro)
app.post('/admin/chunk', async (c) => {
  try {
    await runChunkingPipeline(c.env);
    return c.json({ status: 'success', message: 'Chunking completed' });
  } catch (e: any) {
    return c.json({ error: e.message }, 500);
  }
});

export default {
  fetch: app.fetch,
  
  // O Cron roda tudo em sequência
  async scheduled(event: ScheduledEvent, env: Bindings, ctx: ExecutionContext) {
    ctx.waitUntil((async () => {
      console.log("Cron started: Canonizer");
      await runCanonizerPipeline(env);
      
      console.log("Cron started: Chunker");
      await runChunkingPipeline(env);
    })());
  },
};
