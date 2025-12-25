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
};
