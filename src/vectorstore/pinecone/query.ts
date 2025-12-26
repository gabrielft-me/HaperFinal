export type PineconeQueryFilter = Record<string, any>;

export type ScoredVector = {
  id: string;
  score: number;
  metadata?: Record<string, any>;
};

export async function queryPinecone(
  vector: number[], 
  topK: number, 
  filter: PineconeQueryFilter | undefined,
  apiKey: string, 
  host: string
): Promise<ScoredVector[]> {
  
  const body: any = {
    vector,
    topK,
    includeMetadata: true
  };

  if (filter && Object.keys(filter).length > 0) {
    body.filter = filter;
  }

  const response = await fetch(`${host}/query`, {
    method: 'POST',
    headers: {
      'Api-Key': apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const txt = await response.text();
    throw new Error(`Pinecone Query Error: ${txt}`);
  }

  const data = await response.json() as any;
  return data.matches || [];
}
