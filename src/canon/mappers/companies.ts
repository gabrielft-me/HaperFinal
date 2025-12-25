import { CanonicalEvent } from '../../types/memory';

export function mapCompany(row: any): CanonicalEvent {
  const title = `Company — ${row.company_name || 'Unknown'}`;

  // Helper para formatar booleanos/flags
  const flag = (key: string, label: string) => row[key] ? `[${label}]` : '';
  const checked = (val: any) => val ? 'Yes' : 'No';

  // Construção do "Card" padronizado
  const textParts = [
    `Company: ${row.company_name}`,
    
    // Status & Stage
    `Stage: ${row.company_stage_manual || '-'} | Kanban: ${row.submissions_kanban_status || '-'}`,
    
    // Pending Actions
    `Pending: ${row.pending_action || 'None'}`,
    row.pending_actor_name ? `Actor: ${row.pending_actor_name}` : null,
    row.pending_action_date_time ? `Due: ${new Date(row.pending_action_date_time).toISOString()}` : null,

    // QA / QC / Checks
    `QA Status: ${row.qa_status || '-'}`,
    (row.qa_notes || row.qa_assigned) ? `QA Details: ${row.qa_assigned || ''} ${row.qa_notes || ''}`.trim() : null,
    `Checks: QC=${checked(row.qc_checked)} | Sub=${checked(row.sub_checked)} | Pitched=${checked(row.pitched_checked)}`,

    // Flags (só mostra se for true)
    [
      flag('dead_lead', 'DEAD LEAD'),
      flag('instant_quote', 'INSTANT QUOTE'),
      flag('renewal_active', 'RENEWAL ACTIVE'),
      flag('duplicate_main_id', 'DUPLICATE')
    ].filter(Boolean).join(' '),

    // Context & Notes
    row.intake_notes ? `Intake Notes:
${row.intake_notes}` : null,
    row.customer_context ? `Customer Context:
${row.customer_context}` : null,
    row.shabaiq_notes ? `Shabaiq Notes:
${row.shabaiq_notes}` : null,
    
    // Industry (mantido pois é útil)
    `Industry: ${row.company_industry || '-'} / ${row.company_sub_industry || '-'}`
  ];

  return {
    source_table: 'companies',
    source_pk: String(row.id),
    source_updated_at: row.updated_at ? new Date(row.updated_at) : null,
    event_type: 'company_snapshot', // Ajustado conforme solicitado
    occurred_at: new Date(row.updated_at || row.created_at || new Date()),
    title: title,
    text_canonical: textParts.filter(Boolean).join('\n'), // Remove linhas vazias/nulls
    company_id: String(row.id),
    metadata: {
      stage: row.company_stage_manual,
      kanban: row.submissions_kanban_status,
      pending_action: row.pending_action,
      qa_status: row.qa_status,
      dead_lead: row.dead_lead,
      renewal_active: row.renewal_active
    }
  };
}