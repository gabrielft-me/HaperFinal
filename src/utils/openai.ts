export async function generateAnswer(context: string, query: string, apiKey: string): Promise<string> {
  const messages = [
    { role: 'system', content: 'You are a helpful assistant. Answer the user query based only on the provided context. If the answer is not in the context, say you do not know.' },
    { role: 'user', content: `Context:\n${context}\n\nQuery: ${query}` }
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: messages,
      temperature: 0.1
    })
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenAI Chat Error: ${error}`);
  }

  const data = await response.json() as any;
  return data.choices[0].message.content;
}
