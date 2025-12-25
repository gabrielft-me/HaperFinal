import { CanonicalEvent } from '../../types/memory';
import { stripHtml } from '../normalize/htmlToText';

export function mapEmailLog(row: any): CanonicalEvent {
  const cleanBody = stripHtml(row.html_body || row.text_body || '');
  return {
    source_table: 'email_log',
    source_pk: String(row.id),
    source_updated_at: row.last_modified ? new Date(row.last_modified) : null,
    event_type: 'email',
    occurred_at: new Date(row.activity_start_time || row.created_at || new Date()),
    title: `Email: ${row.subject || '(No Subject)'}`,
    text_canonical: `Subject: ${row.subject}\nFrom: ${row.from}\nTo: ${row.to}\n\n${cleanBody}`,
    company_id: row.company_id ? String(row.company_id) : null,
    email_id: row.email_id ? String(row.email_id) : null,
    thread_id: row.thread_id ? String(row.thread_id) : null,
    metadata: {
      direction: row.activity_direction,
      type: row.activity_type,
      tags: row.stage_tags
    }
  };
}
