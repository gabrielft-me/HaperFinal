-- Tabela de Chunks (Versão compatível com Schema existente)
CREATE TABLE IF NOT EXISTS public.memory_chunks (
    id              BIGSERIAL PRIMARY KEY,
    event_id        BIGINT NOT NULL REFERENCES public.memory_events(id) ON DELETE CASCADE,
    chunk_index     INT NOT NULL,
    chunk_text      TEXT NOT NULL,
    chunk_hash      TEXT NOT NULL,
    
    -- Campos de controle do modelo de embedding (já existentes no DB)
    embedding_model TEXT NOT NULL,
    embedding_dim   INT NOT NULL,
    
    pinecone_id     TEXT NOT NULL,
    created_at      TIMESTAMPTZ DEFAULT NOW(),

    -- Constraints
    UNIQUE(event_id, chunk_index)
);

-- Índice para ID determinístico do vetor
CREATE UNIQUE INDEX IF NOT EXISTS memory_chunks_pinecone_ux 
    ON public.memory_chunks(pinecone_id);

-- Índice de Foreign Key
CREATE INDEX IF NOT EXISTS memory_chunks_event 
    ON public.memory_chunks(event_id);
