import { Hono } from 'hono';
import { Bindings } from './types/memory';
import { handleManualRun } from './workers/manualRun';
import { runCanonizerPipeline } from './pipelines/buildEvents';

const app = new Hono<{ Bindings: Bindings }>();

// Health Check
app.get('/health', (c) => c.text('OK'));

// Admin Trigger (Manual Backfill)
app.post('/admin/run', handleManualRun);

export default {
  fetch: app.fetch,
  
  // Cron Trigger
  async scheduled(event: ScheduledEvent, env: Bindings, ctx: ExecutionContext) {
    ctx.waitUntil(runCanonizerPipeline(env));
  },
};