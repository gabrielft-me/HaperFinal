import { Bindings } from '../types/memory';
import { vectorSearch } from './candidates/vector';

export type RetrievalOptions = {
  topK?: number;
  filter?: Record<string, any>; // Filtros explícitos (ex: { company_id: "123" })
};

export type RetrievalResult = {
  query: string;
  results: {
    text: string;
    score: number;
    source: {
      type: string;
      title: string;
      occurred_at: string;
    };
  }[];
};

export async function retrieve(
  query: string, 
  env: Bindings, 
  options: RetrievalOptions = {}
): Promise<RetrievalResult> {
  const topK = options.topK || 10;
  
  // 1. Busca Vetorial (Simples por enquanto)
  const candidates = await vectorSearch(query, options.filter, topK, env);

  // 2. Montagem da Resposta (Transforma candidates em formato limpo)
  const results = candidates.map(c => ({
    text: c.text,
    score: c.score,
    source: {
      type: c.metadata.event_type || 'unknown',
      title: c.metadata.title || 'Untitled',
      occurred_at: c.metadata.occurred_at 
        ? new Date(c.metadata.occurred_at * 1000).toISOString() 
        : 'unknown'
    }
  }));

  return {
    query,
    results
  };
}
