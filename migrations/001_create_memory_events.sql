-- Tabela Canônica de Eventos
CREATE TABLE IF NOT EXISTS public.memory_events (
    id BIGSERIAL PRIMARY KEY,
    source_table TEXT NOT NULL,
    source_pk TEXT NOT NULL,
    source_updated_at TIMESTAMPTZ,
    event_type TEXT NOT NULL,
    occurred_at TIMESTAMPTZ,
    title TEXT,
    text_canonical TEXT,
    
    -- Foreign Keys
    company_id TEXT,
    contact_id TEXT,
    account_id TEXT,
    quote_id TEXT,
    email_id TEXT,
    thread_id TEXT,
    
    metadata JSONB DEFAULT '{}',
    content_hash TEXT,
    
    is_deleted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_memory_events_source 
    ON public.memory_events(source_table, source_pk);

CREATE INDEX IF NOT EXISTS idx_memory_events_hash 
    ON public.memory_events(content_hash);

CREATE INDEX IF NOT EXISTS idx_memory_events_updated_at 
    ON public.memory_events(updated_at);
