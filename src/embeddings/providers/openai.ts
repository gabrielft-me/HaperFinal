export async function generateEmbedding(text: string, apiKey: string): Promise<number[]> {
  const response = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      input: text,
      model: 'text-embedding-3-large',
      dimensions: 3072 
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI Error: ${error}`);
  }

  const data = await response.json() as any;
  return data.data[0].embedding;
}
