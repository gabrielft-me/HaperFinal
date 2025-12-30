export type EventType = "company_snapshot" | "quote" | "email" | "phone_call" | "email_log" | "phone_call_events";

// O que sai do banco (tabela memory_events)
export type MemoryEventRow = {
  id: number;
  source_table: string;
  source_pk: string;
  event_type: EventType;
  occurred_at?: string | null;
  company_id?: string | null;
  title?: string | null;
  text_canonical: string;
  metadata?: Record<string, any> | null;
  source_updated_at?: Date | null;
};

// O que vamos inserir (tabela memory_chunks)
export type MemoryChunkDraft = {
  event_id: number;
  chunk_index: number;
  chunk_text: string;
  chunk_hash: string;
  pinecone_id: string;
};

// Tipos já existentes (CanonicalEvent, Bindings)...
export interface CanonicalEvent {
  source_table: string;
  source_pk: string;
  source_updated_at: Date | null;
  event_type: string;
  occurred_at: Date;
  title: string;
  text_canonical: string;
  company_id?: string | null;
  contact_id?: string | null;
  account_id?: string | null;
  quote_id?: string | null;
  email_id?: string | null;
  thread_id?: string | null;
  metadata: Record<string, any>;
}

export type Bindings = {

  HYPERDRIVE?: { connectionString: string };

  DATABASE_URL?: string;

  WORKER_NAME?: string;

  BATCH_SIZE?: string;

  

  // APIs Externas

  OPENAI_API_KEY?: string;

  PINECONE_API_KEY?: string;

  PINECONE_INDEX_HOST?: string; // O host do seu índice (ex: https://seu-index.pinecone.io)

  COHERE_API_KEY?: string; // Para re-ranking (Cross Encoder)

};
