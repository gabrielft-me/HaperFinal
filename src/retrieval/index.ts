import { Bindings } from '../types/memory';
import { generateEmbedding } from '../embeddings/providers/openai';
import { queryPinecone } from '../vectorstore/pinecone/query';
import { generateAnswer } from '../utils/openai';
import { rerankResults } from './rerank';

export type RetrievalResult = {
  query: string;
  response: string;
  sourceNodes: any[];
};

export type RetrieveOptions = {
  filter?: Record<string, any>;
};

export async function retrieve(
  query: string, 
  env: Bindings,
  options?: RetrieveOptions
): Promise<RetrievalResult> {
  
  if (!env.OPENAI_API_KEY || !env.PINECONE_API_KEY || !env.PINECONE_INDEX_HOST || !env.COHERE_API_KEY) {
    throw new Error("Missing API Keys for retrieval (OpenAI, Pinecone or Cohere)");
  }

  // 1. Generate Embedding
  const vector = await generateEmbedding(query, env.OPENAI_API_KEY);

  // 2. Query Pinecone (Broad Search: Top 50)
  const matches = await queryPinecone(
    vector, 
    50, 
    options?.filter, 
    env.PINECONE_API_KEY, 
    env.PINECONE_INDEX_HOST
  );

  let sourceNodes = matches.map(match => ({
    text: match.metadata?.text || '',
    score: match.score,
    metadata: match.metadata
  }));

  // 3. Re-rank (Cross Encoder) - Mandatory
  sourceNodes = await rerankResults(query, sourceNodes, 10, env.COHERE_API_KEY);

  // 4. Construct Context
  const context = sourceNodes.map(node => node.text).join("\n\n---\n\n");

  // 5. Generate Answer
  const response = await generateAnswer(context, query, env.OPENAI_API_KEY);

  return {
    query,
    response,
    sourceNodes
  };
}
