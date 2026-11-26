-- ==============================================================================
-- ClaimSense AI - Phase 3 to 6 Workflow Extensions
-- Support for Report Versioning, Investigation Desk, and Workflow Enhancements
-- ==============================================================================

-- 1. Add Full Report Sections & PDF Storage to ai_reports
ALTER TABLE public.ai_reports 
    DROP CONSTRAINT IF EXISTS ai_reports_claim_id_key;

ALTER TABLE public.ai_reports 
    ADD COLUMN IF NOT EXISTS version INTEGER DEFAULT 1,
    ADD COLUMN IF NOT EXISTS is_current BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS report_sections JSONB DEFAULT '{}'::jsonb,
    ADD COLUMN IF NOT EXISTS report_pdf_url TEXT;

-- Index for current version lookup
CREATE INDEX IF NOT EXISTS idx_ai_reports_claim_version ON public.ai_reports(claim_id, version);
CREATE INDEX IF NOT EXISTS idx_ai_reports_is_current ON public.ai_reports(claim_id, is_current);

-- 2. Investigation Notes & Records
CREATE TABLE IF NOT EXISTS public.investigation_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
    investigator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    investigator_name TEXT NOT NULL,
    action_type TEXT NOT NULL DEFAULT 'note', -- 'note', 'flag_raised', 'flag_resolved', 'escalation'
    finding TEXT NOT NULL,
    evidence_urls TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'escalated')),
    created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_investigation_notes_claim_id ON public.investigation_notes(claim_id);

-- Enable RLS on investigation_notes
ALTER TABLE public.investigation_notes ENABLE ROW LEVEL SECURITY;

-- Investigation notes policies
DROP POLICY IF EXISTS "Insurance reviewers can manage investigation notes" ON public.investigation_notes;
CREATE POLICY "Insurance reviewers can manage investigation notes"
    ON public.investigation_notes FOR ALL
    USING (public.current_user_role() = 'insurance');

DROP POLICY IF EXISTS "Submitters can view public investigation outcomes" ON public.investigation_notes;
CREATE POLICY "Submitters can view public investigation outcomes"
    ON public.investigation_notes FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() = 'hospital')
        )
    );

-- 3. Document Requests Table Enhancements
ALTER TABLE public.document_requests
    ADD COLUMN IF NOT EXISTS deadline TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS assigned_to_role user_role DEFAULT 'customer',
    ADD COLUMN IF NOT EXISTS response_notes TEXT;

-- 4. Enable Supabase Realtime for Notifications & Claims
-- (Safe DO block for publication replication)
DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.claims;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.document_requests;
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;
