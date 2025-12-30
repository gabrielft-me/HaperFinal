import { Bindings } from '../types/memory';
import { generateEmbedding } from '../embeddings/providers/openai';
import { queryPinecone } from '../vectorstore/pinecone/query';
import { generateAnswer } from '../utils/openai';
import { rerankResults, ScoredNode } from './rerank';

export type RetrievalTrace = {
  step_1_retrieval_count: number;
  step_2_rerank_count: number;
  latency_embedding_ms: number;
  latency_pinecone_ms: number;
  latency_rerank_ms: number;
  latency_llm_ms: number;
  pre_rerank_top_5_ids: string[]; // IDs dos top 5 vetoriais
  post_rerank_top_5: {            // Top 5 finais com scores
    id: string;
    text_preview: string;
    semantic_score: number;
    vector_score: number;
    rank_change: number; // Posição Nova - Posição Original
  }[];
};

export type RetrievalResult = {
  query: string;
  response: string;
  sourceNodes: any[];
  trace: RetrievalTrace;
};

export type RetrieveOptions = {
  filter?: Record<string, any>;
};

export async function retrieve(
  query: string, 
  env: Bindings,
  options?: RetrieveOptions
): Promise<RetrievalResult> {
  
  const startTotal = Date.now();
  const trace: Partial<RetrievalTrace> = {};

  if (!env.OPENAI_API_KEY || !env.PINECONE_API_KEY || !env.PINECONE_INDEX_HOST || !env.COHERE_API_KEY) {
    throw new Error("Missing API Keys for retrieval (OpenAI, Pinecone or Cohere)");
  }

  // 1. Generate Embedding
  const t0 = Date.now();
  const vector = await generateEmbedding(query, env.OPENAI_API_KEY);
  trace.latency_embedding_ms = Date.now() - t0;

  // 2. Query Pinecone (Broad Search: Top 50)
  const t1 = Date.now();
  const matches = await queryPinecone(
    vector, 
    50, 
    options?.filter, 
    env.PINECONE_API_KEY, 
    env.PINECONE_INDEX_HOST
  );
  trace.latency_pinecone_ms = Date.now() - t1;
  trace.step_1_retrieval_count = matches.length;
  trace.pre_rerank_top_5_ids = matches.slice(0, 5).map(m => m.id);

  let sourceNodes: ScoredNode[] = matches.map(match => ({
    text: match.metadata?.text || '',
    score: match.score,
    metadata: { ...match.metadata, pinecone_id: match.id }
  }));

  // 3. Re-rank (Cross Encoder) - Mandatory
  const t2 = Date.now();
  sourceNodes = await rerankResults(query, sourceNodes, 10, env.COHERE_API_KEY);
  trace.latency_rerank_ms = Date.now() - t2;
  trace.step_2_rerank_count = sourceNodes.length;

  // Montar dados detalhados para Eval
  trace.post_rerank_top_5 = sourceNodes.slice(0, 5).map((node, newIndex) => {
    const originalIndex = node.metadata?.rerank_index ?? -1;
    return {
      id: node.metadata?.pinecone_id,
      text_preview: node.text.substring(0, 50) + "...",
      semantic_score: node.score,
      vector_score: node.metadata?.vector_score || 0,
      rank_change: newIndex - originalIndex // Ex: Se era o 40º e virou 1º => 0 - 39 = -39 (Subiu muito)
    };
  });

  // 4. Construct Context
  const context = sourceNodes.map(node => node.text).join("\n\n---\n\n");

  // 5. Generate Answer
  const t3 = Date.now();
  const response = await generateAnswer(context, query, env.OPENAI_API_KEY);
  trace.latency_llm_ms = Date.now() - t3;

  // Log Estruturado para Observabilidade (Datadog/Cloudflare Logs)
  console.log(JSON.stringify({
    event: "retrieval_eval",
    query: query,
    trace: trace,
    timestamp: new Date().toISOString()
  }));

  return {
    query,
    response,
    sourceNodes,
    trace: trace as RetrievalTrace
  };
}
