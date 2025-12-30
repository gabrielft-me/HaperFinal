export type ScoredNode = {
  text: string;
  score: number;
  metadata?: Record<string, any>;
};

export async function rerankResults(
  query: string,
  nodes: ScoredNode[],
  topN: number,
  apiKey?: string
): Promise<ScoredNode[]> {
  if (!apiKey || nodes.length === 0) {
    return nodes.slice(0, topN);
  }

  try {
    const documents = nodes.map((node) => node.text);

    const response = await fetch('https://api.cohere.ai/v1/rerank', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Request-Source': 'harper-worker'
      },
      body: JSON.stringify({
        model: 'rerank-english-v3.0',
        query: query,
        documents: documents,
        top_n: topN,
        return_documents: false // Return only indices to save bandwidth
      })
    });

    if (!response.ok) {
      console.warn(`Cohere Rerank Warning: ${await response.text()}`);
      return nodes.slice(0, topN); // Fallback
    }

    const data = await response.json() as any;
    
    // Map the Cohere results back to the original nodes
    const reranked: ScoredNode[] = data.results.map((res: any) => {
      const originalNode = nodes[res.index];
      
      // Preserve the original Pinecone score for comparison (Eval)
      const enrichedMetadata = {
        ...originalNode.metadata,
        vector_score: originalNode.score, // Score original (Cosine Similarity)
        rerank_index: res.index           // Original position in the Pinecone list
      };

      return {
        text: originalNode.text,
        metadata: enrichedMetadata,
        score: res.relevance_score // Update the score with the real semantic relevance
      };
    });

    return reranked;

  } catch (e) {
    console.error("Rerank failed, using original order:", e);
    return nodes.slice(0, topN);
  }
}
