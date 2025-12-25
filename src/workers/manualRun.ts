import { Context } from 'hono';
import { Bindings } from '../types/memory';
import { runCanonizerPipeline } from '../pipelines/buildEvents';

export async function handleManualRun(c: Context<{ Bindings: Bindings }>) {
  try {
    await runCanonizerPipeline(c.env);
    return c.json({ status: 'success', message: 'Batch processing completed' });
  } catch (e: any) {
    console.error(e);
    return c.json({ status: 'error', error: e.message }, 500);
  }
}
