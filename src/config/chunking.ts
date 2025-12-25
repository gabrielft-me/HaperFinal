import { EventType } from "../types/memory";

export type ChunkPolicy = {
  targetTokens: number;
  maxTokens: number;
  minTokens: number;
  overlapRatio: number; // 0.0 - 0.5 typical
  sentenceFallback: boolean;
};

// Mapeia os nomes de event_type que estão no banco para as políticas
export const CHUNK_POLICIES: Record<string, ChunkPolicy> = {
  // Companies e Quotes: Estruturados, baseados em seções
  company_snapshot: { targetTokens: 350, maxTokens: 450, minTokens: 160, overlapRatio: 0, sentenceFallback: true },
  company_update: { targetTokens: 350, maxTokens: 450, minTokens: 160, overlapRatio: 0, sentenceFallback: true }, // Alias
  
  quote: { targetTokens: 350, maxTokens: 450, minTokens: 160, overlapRatio: 0, sentenceFallback: true },
  quote_update: { targetTokens: 350, maxTokens: 450, minTokens: 160, overlapRatio: 0, sentenceFallback: true }, // Alias

  // Emails: Texto corrido, precisa de overlap
  email: { targetTokens: 350, maxTokens: 450, minTokens: 120, overlapRatio: 0.15, sentenceFallback: true },

  // Calls: Texto longo sequencial, precisa de overlap maior
  phone_call: { targetTokens: 350, maxTokens: 450, minTokens: 140, overlapRatio: 0.2, sentenceFallback: true },
};

export const DEFAULT_POLICY: ChunkPolicy = {
  targetTokens: 350,
  maxTokens: 450,
  minTokens: 120,
  overlapRatio: 0.1,
  sentenceFallback: true,
};
