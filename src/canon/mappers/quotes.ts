import { CanonicalEvent } from '../../types/memory';
import { stableStringify } from '../normalize/stableStringify';

export function mapQuote(row: any): CanonicalEvent {
  return {
    source_table: 'quotes',
    source_pk: String(row.id),
    source_updated_at: row.updated_at ? new Date(row.updated_at) : null,
    event_type: 'quote_update',
    occurred_at: new Date(row.updated_at || row.created_at || new Date()),
    title: `Quote ${row.quote_number || row.id} - ${row.status}`,
    text_canonical: `Quote #${row.quote_number}
Status: ${row.status}
Total Cost: ${row.total_cost}
Carrier: ${row.carrier}
Coverage: ${stableStringify(row.coverage_details)}`,
    company_id: row.company_id ? String(row.company_id) : null,
    account_id: row.account_id ? String(row.account_id) : null,
    quote_id: String(row.id),
    metadata: {
      premium: row.premium,
      effective_date: row.proposed_effective_date,
      expiration_date: row.proposed_expiration_date
    }
  };
}
