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
  // Se não houver chave de API ou se houver poucos resultados, retorna como está (limitado a topN)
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
        model: 'rerank-english-v3.0', // Ou 'rerank-multilingual-v3.0' se suportar PT-BR
        query: query,
        documents: documents,
        top_n: topN,
        return_documents: false // Retorna apenas índices para economizar banda
      })
    });

    if (!response.ok) {
      console.warn(`Cohere Rerank Warning: ${await response.text()}`);
      return nodes.slice(0, topN); // Fallback
    }

    const data = await response.json() as any;
    
    // Mapeia os resultados do Cohere de volta para os nós originais
    const reranked: ScoredNode[] = data.results.map((res: any) => {
      const originalNode = nodes[res.index];
      return {
        ...originalNode,
        score: res.relevance_score // Atualiza o score com a relevância semântica real
      };
    });

    return reranked;

  } catch (e) {
    console.error("Rerank failed, using original order:", e);
    return nodes.slice(0, topN);
  }
}
