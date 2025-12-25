import { CanonicalEvent } from '../../types/memory';

export function mapPhoneCall(row: any): CanonicalEvent {
  const dir = row.call_direction === 'inbound' ? 'Incoming' : 'Outgoing';
  const updatedAt = row.completed_at || row.created_at;
  
  return {
    source_table: 'phone_call_events',
    source_pk: String(row.id),
    source_updated_at: updatedAt ? new Date(updatedAt) : null,
    event_type: 'phone_call',
    occurred_at: new Date(row.completed_at || row.created_at || new Date()),
    title: `Call ${dir} (${row.call_duration_seconds}s)`,
    text_canonical: `Summary: ${row.call_summary}\n\nTranscript: ${row.call_transcript}`,
    company_id: row.company_id ? String(row.company_id) : null,
    contact_id: row.contact_id ? String(row.contact_id) : null,
    metadata: {
      duration: row.call_duration_seconds,
      provider: row.phone_provider,
      call_source: row.call_source
    }
  };
}
