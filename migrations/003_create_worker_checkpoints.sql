-- Tabela de Checkpoints
CREATE TABLE IF NOT EXISTS public.worker_checkpoints (
  worker_name     text NOT NULL,
  source_table    text NOT NULL,
  cursor_type     text NOT NULL DEFAULT 'timestamptz',
  cursor_value_ts timestamptz,
  cursor_value_id bigint,
  updated_at      timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (worker_name, source_table)
);
