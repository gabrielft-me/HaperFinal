import { Context } from 'hono';
import { Bindings } from '../types/memory';
import { retrieve } from '../retrieval';

export async function handleChat(c: Context<{ Bindings: Bindings }>) {
  try {
    const body = await c.req.json();
    const { message } = body;

    if (!message || typeof message !== 'string') {
      return c.json({ error: 'Message is required' }, 400);
    }

    // Use the RAG retrieval to find relevant information
    const result = await retrieve(message, c.env);

    // Build sources from the retrieved nodes
    const sources = result.sourceNodes.slice(0, 3).map((node) => ({
      title: node.metadata?.title || 'Untitled',
      type: node.metadata?.event_type || 'Unknown',
      score: node.score,
    }));

    return c.json({
      answer: result.response,
      sources,
    });
  } catch (e: any) {
    console.error('Chat error:', e);
    return c.json({ error: e.message }, 500);
  }
}
