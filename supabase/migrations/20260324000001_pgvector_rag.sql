-- ==============================================================================
-- ClaimSense AI - Genuine RAG & pgvector Migration
-- Enables PostgreSQL pgvector extension, vector tables, cosine index & similarity RPC
-- ==============================================================================

-- 1. Enable pgvector Extension
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. Policy Chunks Table (1536-Dimensional Embeddings)
CREATE TABLE IF NOT EXISTS public.policy_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id TEXT NOT NULL DEFAULT 'POL-STANDARD',
    policy_name TEXT NOT NULL DEFAULT 'Standard Health Policy',
    clause_id TEXT NOT NULL,
    clause_title TEXT NOT NULL,
    page_number INTEGER DEFAULT 1,
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    coverage_status TEXT DEFAULT 'Covered',
    limit_rule TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Claim Documents Chunks Table (Claim-Specific RAG with Multi-Tenant Isolation)
CREATE TABLE IF NOT EXISTS public.claim_document_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id TEXT NOT NULL,
    user_id UUID,
    document_id TEXT,
    document_type TEXT NOT NULL DEFAULT 'Hospital Bill',
    source_document TEXT NOT NULL,
    page_number INTEGER DEFAULT 1,
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Cosine Similarity Indices
CREATE INDEX IF NOT EXISTS idx_policy_chunks_embedding 
    ON public.policy_chunks 
    USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);

CREATE INDEX IF NOT EXISTS idx_claim_doc_chunks_embedding 
    ON public.claim_document_chunks 
    USING ivfflat (embedding vector_cosine_ops)
    WITH (lists = 100);

CREATE INDEX IF NOT EXISTS idx_claim_doc_chunks_claim_id 
    ON public.claim_document_chunks (claim_id);

-- 5. Semantic Vector Similarity Search Function (Cosine Distance <=>)
CREATE OR REPLACE FUNCTION public.match_policy_chunks (
    query_embedding VECTOR(1536),
    match_threshold FLOAT DEFAULT 0.20,
    match_count INT DEFAULT 5
)
RETURNS TABLE (
    id UUID,
    clause_id TEXT,
    clause_title TEXT,
    page_number INT,
    content TEXT,
    coverage_status TEXT,
    limit_rule TEXT,
    similarity FLOAT
)
LANGUAGE sql STABLE
AS $$
    SELECT
        id,
        clause_id,
        clause_title,
        page_number,
        content,
        coverage_status,
        limit_rule,
        1 - (embedding <=> query_embedding) AS similarity
    FROM public.policy_chunks
    WHERE 1 - (embedding <=> query_embedding) > match_threshold
    ORDER BY similarity DESC
    LIMIT match_count;
$$;

-- 6. Row Level Security (RLS)
ALTER TABLE public.policy_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_document_chunks ENABLE ROW LEVEL SECURITY;

-- Policy chunks are publicly readable by all authenticated and anonymous users
DROP POLICY IF EXISTS "Policy chunks are readable by all" ON public.policy_chunks;
CREATE POLICY "Policy chunks are readable by all"
    ON public.policy_chunks FOR SELECT
    USING (true);

-- Claim document chunks: Claimants can only query their own claim chunks
DROP POLICY IF EXISTS "Claimants can only view their own claim chunks" ON public.claim_document_chunks;
CREATE POLICY "Claimants can only view their own claim chunks"
    ON public.claim_document_chunks FOR SELECT
    USING (
        auth.uid() = user_id OR 
        EXISTS (
            SELECT 1 FROM public.profiles p 
            WHERE p.id = auth.uid() AND p.role IN ('insurance', 'hospital')
        )
    );
