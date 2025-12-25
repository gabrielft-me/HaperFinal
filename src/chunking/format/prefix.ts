import { MemoryEventRow } from "../../types/memory";

export function buildChunkPrefix(e: MemoryEventRow): string {
  const occurred = e.occurred_at ? new Date(e.occurred_at).toISOString() : "";
  const company = e.company_id ?? "";
  return `Company=${company} | Type=${e.event_type} | OccurredAt=${occurred} | Source=${e.source_table}:${e.source_pk}`;
}

export function withPrefix(prefix: string, body: string): string {
  return `${prefix}\n\n${body}`.trim();
}

// Gera um ID determinístico para o Pinecone
export function makePineconeId(e: MemoryEventRow, chunkIndex: number, chunkHash: string): string {
  // source_table:source_pk:index:hash_suffix
  const h = chunkHash.slice(0, 12);
  return `${e.source_table}:${e.source_pk}:${chunkIndex}:${h}`;
}
