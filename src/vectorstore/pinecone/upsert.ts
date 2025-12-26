export type PineconeVector = {
  id: string;
  values: number[];
  metadata: Record<string, any>;
};

export async function upsertToPinecone(vectors: PineconeVector[], apiKey: string, host: string) {
  // O Pinecone recebe um objeto com o campo 'vectors'
  const response = await fetch(`${host}/vectors/upsert`, {
    method: 'POST',
    headers: {
      'Api-Key': apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ vectors })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Pinecone Error: ${error}`);
  }

  return await response.json();
}

