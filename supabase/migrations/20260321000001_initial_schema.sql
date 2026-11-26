-- ==============================================================================
-- ClaimSense AI - Healthcare Insurance Claim Assessment & Verification Platform
-- PHASE 2: Comprehensive Database Schema Migration with PostgreSQL, pgvector & RLS
-- ==============================================================================

-- 1. Enable Required Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- 2. Custom Enumeration Types
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('customer', 'hospital', 'insurance');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE org_type AS ENUM ('hospital', 'insurance', 'tpa');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE claim_status AS ENUM (
        'submitted',
        'ocr_processing',
        'extracted',
        'verifying',
        'ready_for_review',
        'documents_missing',
        'investigation_required',
        'approved',
        'partially_approved',
        'rejected'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE document_type AS ENUM (
        'Hospital Bill',
        'Discharge Summary',
        'Prescription',
        'Diagnostic Report',
        'Laboratory Report',
        'Medical Certificate',
        'Other'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE treatment_mode AS ENUM (
        'Inpatient Medical',
        'Surgical',
        'Day Care',
        'Emergency'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE risk_level AS ENUM ('Low', 'Medium', 'High');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE review_decision AS ENUM ('approved', 'partially_approved', 'rejected');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- ==============================================================================
-- 3. Core Tables
-- ==============================================================================

-- 3.1. ORGANIZATIONS TABLE
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type org_type NOT NULL DEFAULT 'hospital',
    registration_number TEXT,
    address TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    nabh_accredited BOOLEAN DEFAULT false,
    irda_number TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3.2. USER PROFILES TABLE (Linked with Supabase Auth auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'customer',
    phone TEXT,
    avatar_url TEXT,
    organization_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    organization_name TEXT,
    policy_number TEXT,
    abha_id TEXT,
    designation TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3.3. ORGANIZATION MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.organization_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    role_in_org TEXT DEFAULT 'member',
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(organization_id, user_id)
);

-- 3.4. CLAIMS TABLE
CREATE TABLE IF NOT EXISTS public.claims (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_number TEXT UNIQUE NOT NULL,
    policy_number TEXT NOT NULL,
    policy_name TEXT NOT NULL,
    patient_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    patient_name TEXT NOT NULL,
    patient_age INTEGER,
    patient_gender TEXT,
    patient_phone TEXT,
    patient_email TEXT,
    hospital_id UUID REFERENCES public.organizations(id) ON DELETE SET NULL,
    hospital_name TEXT NOT NULL,
    treating_doctor TEXT,
    admission_date DATE,
    discharge_date DATE,
    diagnosis TEXT NOT NULL,
    icd_code TEXT,
    treatment_type treatment_mode DEFAULT 'Surgical',
    claimed_amount NUMERIC(12, 2) NOT NULL,
    submission_date TIMESTAMPTZ DEFAULT now(),
    submitted_by_role user_role DEFAULT 'customer',
    status claim_status DEFAULT 'submitted',
    ai_processing_status TEXT DEFAULT 'Not Started',
    ai_risk_level risk_level DEFAULT 'Low',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3.5. CLAIM DOCUMENTS TABLE
CREATE TABLE IF NOT EXISTS public.claim_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    file_type TEXT NOT NULL,
    document_type document_type NOT NULL,
    uploaded_at TIMESTAMPTZ DEFAULT now(),
    uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    uploaded_by_name TEXT,
    storage_path TEXT NOT NULL,
    file_hash TEXT NOT NULL,
    ocr_text TEXT,
    ocr_confidence NUMERIC(4, 3),
    page_count INTEGER DEFAULT 1,
    status TEXT DEFAULT 'processed',
    preview_url TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.6. EXTRACTED DATA TABLE (Structured Pydantic Data)
CREATE TABLE IF NOT EXISTS public.extracted_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE UNIQUE,
    patient_name TEXT,
    patient_age INTEGER,
    patient_gender TEXT,
    hospital_name TEXT,
    hospital_address TEXT,
    doctor_name TEXT,
    doctor_registration TEXT,
    diagnosis TEXT,
    icd_code TEXT,
    treatment TEXT,
    procedure_name TEXT,
    admission_date DATE,
    discharge_date DATE,
    bill_number TEXT,
    bill_date DATE,
    line_items JSONB DEFAULT '[]'::jsonb,
    subtotal_amount NUMERIC(12, 2),
    tax_amount NUMERIC(12, 2) DEFAULT 0,
    discount_amount NUMERIC(12, 2) DEFAULT 0,
    total_claimed_amount NUMERIC(12, 2),
    confidence_score NUMERIC(4, 3),
    uncertain_fields TEXT[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.7. INSURANCE POLICIES TABLE
CREATE TABLE IF NOT EXISTS public.insurance_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    insurer TEXT NOT NULL,
    policy_type TEXT NOT NULL,
    sum_insured NUMERIC(12, 2) NOT NULL,
    waiting_period_general INTEGER DEFAULT 30,
    ped_waiting_period_months INTEGER DEFAULT 24,
    room_rent_cap_percentage NUMERIC(5, 2) DEFAULT 1.0,
    copay_percentage NUMERIC(5, 2) DEFAULT 0,
    document_pdf_url TEXT,
    total_chunks INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.8. POLICY CHUNKS TABLE (with pgvector embedding support)
CREATE TABLE IF NOT EXISTS public.policy_chunks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_id UUID NOT NULL REFERENCES public.insurance_policies(id) ON DELETE CASCADE,
    clause_id TEXT NOT NULL,
    clause_title TEXT NOT NULL,
    page_number INTEGER,
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    coverage_status TEXT DEFAULT 'covered',
    limit_rule TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.9. VERIFICATION RESULTS TABLE (Deterministic Rules)
CREATE TABLE IF NOT EXISTS public.verification_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('passed', 'warning', 'failed')),
    finding TEXT NOT NULL,
    detail TEXT,
    evidence_ref TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.10. INTEGRITY RESULTS TABLE (Forensic Checks)
CREATE TABLE IF NOT EXISTS public.integrity_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
    check_type TEXT NOT NULL,
    severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    recommendation TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.11. DOCUMENT REQUESTS TABLE
CREATE TABLE IF NOT EXISTS public.document_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE,
    requested_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    requested_by_name TEXT NOT NULL,
    document_type document_type NOT NULL,
    reason TEXT NOT NULL,
    requested_at TIMESTAMPTZ DEFAULT now(),
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'submitted', 'cancelled')),
    uploaded_document_id UUID REFERENCES public.claim_documents(id) ON DELETE SET NULL,
    uploaded_at TIMESTAMPTZ
);

-- 3.12. AI REPORTS TABLE
CREATE TABLE IF NOT EXISTS public.ai_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE UNIQUE,
    generated_at TIMESTAMPTZ DEFAULT now(),
    model_engine TEXT NOT NULL,
    overall_risk_score INTEGER NOT NULL,
    recommended_payable_amount NUMERIC(12, 2) NOT NULL,
    advisory_summary TEXT NOT NULL,
    financial_breakdown JSONB NOT NULL,
    policy_applicability_summary TEXT,
    clinical_consistency_rating TEXT,
    processing_limitations TEXT[] DEFAULT '{}',
    disclaimer TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.13. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
    target_role TEXT DEFAULT 'all',
    claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
    claim_number TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'alert')),
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3.14. CLAIM REVIEWS TABLE (Final Human Decisions)
CREATE TABLE IF NOT EXISTS public.claim_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID NOT NULL REFERENCES public.claims(id) ON DELETE CASCADE UNIQUE,
    reviewer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    reviewer_name TEXT NOT NULL,
    decision review_decision NOT NULL,
    claimed_amount NUMERIC(12, 2) NOT NULL,
    approved_amount NUMERIC(12, 2) NOT NULL,
    deductions_amount NUMERIC(12, 2) NOT NULL,
    decision_reason TEXT NOT NULL,
    supporting_comments TEXT NOT NULL,
    reviewed_at TIMESTAMPTZ DEFAULT now(),
    audit_signature TEXT NOT NULL
);

-- 3.15. AUDIT LOGS TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    claim_id UUID REFERENCES public.claims(id) ON DELETE CASCADE,
    actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    actor_name TEXT NOT NULL,
    actor_role user_role NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- ==============================================================================
-- 4. Performance Indexes
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_claims_patient_id ON public.claims(patient_id);
CREATE INDEX IF NOT EXISTS idx_claims_hospital_id ON public.claims(hospital_id);
CREATE INDEX IF NOT EXISTS idx_claims_status ON public.claims(status);
CREATE INDEX IF NOT EXISTS idx_claims_claim_number ON public.claims(claim_number);
CREATE INDEX IF NOT EXISTS idx_claim_documents_claim_id ON public.claim_documents(claim_id);
CREATE INDEX IF NOT EXISTS idx_claim_documents_file_hash ON public.claim_documents(file_hash);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_target_role ON public.notifications(target_role);
CREATE INDEX IF NOT EXISTS idx_audit_logs_claim_id ON public.audit_logs(claim_id);

-- Vector similarity index for Policy RAG
CREATE INDEX IF NOT EXISTS idx_policy_chunks_embedding ON public.policy_chunks 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- ==============================================================================
-- 5. Automatic Profile Creation on Supabase Auth SignUp
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    user_role_val public.user_role;
BEGIN
    -- Extract role from user metadata, defaulting to customer
    user_role_val := COALESCE((new.raw_user_meta_data->>'role')::public.user_role, 'customer'::public.user_role);

    INSERT INTO public.profiles (
        id,
        name,
        email,
        role,
        phone,
        organization_name,
        policy_number,
        created_at,
        updated_at
    )
    VALUES (
        new.id,
        COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
        new.email,
        user_role_val,
        new.raw_user_meta_data->>'phone',
        new.raw_user_meta_data->>'organization_name',
        new.raw_user_meta_data->>'policy_number',
        now(),
        now()
    )
    ON CONFLICT (id) DO UPDATE
    SET 
        name = EXCLUDED.name,
        email = EXCLUDED.email,
        role = EXCLUDED.role,
        organization_name = EXCLUDED.organization_name,
        updated_at = now();

    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach trigger to auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 6. Storage Buckets Setup
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('claim-documents', 'claim-documents', false, 26214400, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
    ('policy-documents', 'policy-documents', false, 52428800, ARRAY['application/pdf'])
ON CONFLICT (id) DO UPDATE 
SET 
    public = false,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ==============================================================================
-- 7. Row Level Security (RLS) Configuration
-- ==============================================================================

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claims ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.extracted_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.insurance_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_chunks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.integrity_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.document_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.claim_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check user role from auth.uid()
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS public.user_role AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- 7.1. PROFILES POLICIES
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile" 
    ON public.profiles FOR SELECT 
    USING (auth.uid() = id OR public.current_user_role() IN ('insurance', 'hospital'));

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" 
    ON public.profiles FOR UPDATE 
    USING (auth.uid() = id);

-- 7.2. ORGANIZATIONS POLICIES
DROP POLICY IF EXISTS "Organizations are viewable by authenticated users" ON public.organizations;
CREATE POLICY "Organizations are viewable by authenticated users" 
    ON public.organizations FOR SELECT 
    TO authenticated 
    USING (true);

-- 7.3. CLAIMS POLICIES
-- Patients access their own claims
DROP POLICY IF EXISTS "Patients can select own claims" ON public.claims;
CREATE POLICY "Patients can select own claims" 
    ON public.claims FOR SELECT 
    USING (patient_id = auth.uid() OR public.current_user_role() = 'insurance');

DROP POLICY IF EXISTS "Patients can insert own claims" ON public.claims;
CREATE POLICY "Patients can insert own claims" 
    ON public.claims FOR INSERT 
    WITH CHECK (patient_id = auth.uid() OR public.current_user_role() IN ('hospital', 'customer'));

-- Hospital staff can view claims associated with their hospital organization
DROP POLICY IF EXISTS "Hospitals can select assigned claims" ON public.claims;
CREATE POLICY "Hospitals can select assigned claims" 
    ON public.claims FOR SELECT 
    USING (
        public.current_user_role() = 'hospital' AND (
            hospital_id IN (SELECT organization_id FROM public.profiles WHERE id = auth.uid())
            OR submitted_by_role = 'hospital'
        )
    );

-- Insurance adjudicators have full review and update capabilities
DROP POLICY IF EXISTS "Reviewers can update claims" ON public.claims;
CREATE POLICY "Reviewers can update claims" 
    ON public.claims FOR UPDATE 
    USING (public.current_user_role() = 'insurance');

-- 7.4. CLAIM DOCUMENTS POLICIES
DROP POLICY IF EXISTS "Users can view documents of authorized claims" ON public.claim_documents;
CREATE POLICY "Users can view documents of authorized claims" 
    ON public.claim_documents FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() IN ('insurance', 'hospital'))
        )
    );

DROP POLICY IF EXISTS "Authorized users can upload documents" ON public.claim_documents;
CREATE POLICY "Authorized users can upload documents" 
    ON public.claim_documents FOR INSERT 
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() IN ('hospital', 'insurance'))
        )
    );

-- 7.5. EXTRACTED DATA, VERIFICATION, INTEGRITY & AI REPORTS
CREATE POLICY "Authorized parties can view extracted data" ON public.extracted_data FOR SELECT USING (true);
CREATE POLICY "Authorized parties can view verification results" ON public.verification_results FOR SELECT USING (true);
CREATE POLICY "Authorized parties can view integrity results" ON public.integrity_results FOR SELECT USING (true);
CREATE POLICY "Authorized parties can view AI reports" ON public.ai_reports FOR SELECT USING (true);
CREATE POLICY "System and Reviewers can insert AI reports" ON public.ai_reports FOR ALL USING (public.current_user_role() = 'insurance');

-- 7.6. DOCUMENT REQUESTS POLICIES
DROP POLICY IF EXISTS "Users can view relevant document requests" ON public.document_requests;
CREATE POLICY "Users can view relevant document requests" 
    ON public.document_requests FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() IN ('insurance', 'hospital'))
        )
    );

DROP POLICY IF EXISTS "Reviewers can create document requests" ON public.document_requests;
CREATE POLICY "Reviewers can create document requests" 
    ON public.document_requests FOR INSERT 
    WITH CHECK (public.current_user_role() = 'insurance');

DROP POLICY IF EXISTS "Reviewers and submitters can update document requests" ON public.document_requests;
CREATE POLICY "Reviewers and submitters can update document requests" 
    ON public.document_requests FOR UPDATE 
    USING (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() IN ('insurance', 'hospital'))
        )
    );

-- 7.7. CLAIM REVIEWS POLICIES
DROP POLICY IF EXISTS "Users can view claim review decisions" ON public.claim_reviews;
CREATE POLICY "Users can view claim review decisions" 
    ON public.claim_reviews FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() IN ('insurance', 'hospital'))
        )
    );

DROP POLICY IF EXISTS "Only insurance reviewers can record decisions" ON public.claim_reviews;
CREATE POLICY "Only insurance reviewers can record decisions" 
    ON public.claim_reviews FOR INSERT 
    WITH CHECK (public.current_user_role() = 'insurance');

-- 7.8. NOTIFICATIONS POLICIES
DROP POLICY IF EXISTS "Users can view own or role-targeted notifications" ON public.notifications;
CREATE POLICY "Users can view own or role-targeted notifications" 
    ON public.notifications FOR SELECT 
    USING (
        user_id = auth.uid() 
        OR target_role = 'all' 
        OR target_role = (public.current_user_role())::text
    );

DROP POLICY IF EXISTS "Users can mark notifications as read" ON public.notifications;
CREATE POLICY "Users can mark notifications as read" 
    ON public.notifications FOR UPDATE 
    USING (user_id = auth.uid() OR target_role = (public.current_user_role())::text);

-- 7.9. AUDIT LOGS POLICIES
DROP POLICY IF EXISTS "Authorized users can view audit logs" ON public.audit_logs;
CREATE POLICY "Authorized users can view audit logs" 
    ON public.audit_logs FOR SELECT 
    USING (
        EXISTS (
            SELECT 1 FROM public.claims c 
            WHERE c.id = claim_id 
            AND (c.patient_id = auth.uid() OR public.current_user_role() IN ('insurance', 'hospital'))
        )
    );

DROP POLICY IF EXISTS "Authenticated users can create audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users can create audit logs" 
    ON public.audit_logs FOR INSERT 
    TO authenticated 
    WITH CHECK (true);

-- 7.10. STORAGE RLS POLICIES FOR OBJECTS
DROP POLICY IF EXISTS "Allow authenticated uploads to claim-documents" ON storage.objects;
CREATE POLICY "Allow authenticated uploads to claim-documents"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'claim-documents');

DROP POLICY IF EXISTS "Allow authorized downloads from claim-documents" ON storage.objects;
CREATE POLICY "Allow authorized downloads from claim-documents"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (bucket_id = 'claim-documents');
