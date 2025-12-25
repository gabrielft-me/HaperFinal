import { CanonicalEvent } from '../../types/memory';

export function mapCompany(row: any): CanonicalEvent {
  const title = `Company: ${row.company_name || 'Unknown'}`;
  const textParts = [
    `Name: ${row.company_name}`,
    `Industry: ${row.company_industry} / ${row.company_sub_industry}`,
    `Stage: ${row.company_stage_manual}`,
    `Status: ${row.submissions_kanban_status}`,
    `Context: ${row.customer_context}`,
    `Notes: ${row.intake_notes}`
  ];

  return {
    source_table: 'companies',
    source_pk: String(row.id),
    source_updated_at: row.updated_at ? new Date(row.updated_at) : null,
    event_type: 'company_update',
    occurred_at: new Date(row.updated_at || row.created_at || new Date()),
    title: title,
    text_canonical: textParts.filter(Boolean).join('\n'),
    company_id: String(row.id),
    metadata: {
      stage: row.company_stage_manual,
      kanban: row.submissions_kanban_status,
      naics: row.company_naics_code
    }
  };
}
