import { Client } from 'pg';
import { CanonicalEvent } from '../../types/memory';
import { stableStringify } from '../../canon/normalize/stableStringify';

export const MemoryEventsRepo = {
  async upsert(client: Client, event: CanonicalEvent, contentHash: string) {
    await client.query(`
        INSERT INTO memory_events 
          (source_table, source_pk, source_updated_at, event_type, occurred_at, title, text_canonical, 
           company_id, contact_id, account_id, quote_id, email_id, thread_id, metadata, content_hash, created_at, updated_at)
        VALUES 
          ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
        ON CONFLICT (source_table, source_pk) 
        DO UPDATE SET
          source_updated_at = EXCLUDED.source_updated_at,
          title = EXCLUDED.title,
          text_canonical = EXCLUDED.text_canonical,
          metadata = EXCLUDED.metadata,
          content_hash = EXCLUDED.content_hash,
          updated_at = NOW()
        WHERE memory_events.content_hash != EXCLUDED.content_hash
      `, [
        event.source_table,
        event.source_pk,
        event.source_updated_at,
        event.event_type,
        event.occurred_at,
        event.title,
        event.text_canonical,
        event.company_id,
        event.contact_id,
        event.account_id,
        event.quote_id,
        event.email_id,
        event.thread_id,
        stableStringify(event.metadata),
        contentHash
      ]);
  },

  async findPendingChunking(client: Client, lastUpdated: string, lastId: string, limit: number) {
    // Composite cursor logic
    return client.query(`
      SELECT * FROM memory_events
      WHERE (updated_at > $1) OR (updated_at = $1 AND id > $2)
      ORDER BY updated_at ASC, id ASC
      LIMIT $3
    `, [lastUpdated, lastId, limit]);
  }
};
