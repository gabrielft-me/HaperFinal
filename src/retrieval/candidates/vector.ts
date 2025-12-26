import { generateEmbedding } from '../../embeddings/providers/openai';
import { queryPinecone } from '../../vectorstore/pinecone/query';
import { Bindings } from '../../types/memory';

export type RetrievalCandidate = {
  id: string; // pinecone_id
  score: number;
  text: string;
  metadata: Record<string, any>;
};

export async function vectorSearch(
  query: string,
  filter: Record<string, any> | undefined,
  topK: number,
  env: Bindings
): Promise<RetrievalCandidate[]> {
  if (!env.OPENAI_API_KEY || !env.PINECONE_API_KEY || !env.PINECONE_INDEX_HOST) {
    throw new Error("Missing API keys for vector search");
  }

  // 1. Embed da query do usuário
  const embedding = await generateEmbedding(query, env.OPENAI_API_KEY);

  // 2. Busca no Pinecone
  const matches = await queryPinecone(embedding, topK, filter, env.PINECONE_API_KEY, env.PINECONE_INDEX_HOST);

  // 3. Normaliza resultados
  return matches.map(m => ({
    id: m.id,
    score: m.score,
    text: m.metadata?.text || '', // Assumindo que salvamos o texto no metadata
    metadata: m.metadata || {}
  }));
}
