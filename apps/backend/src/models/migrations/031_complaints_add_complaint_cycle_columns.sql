-- Add columns for complaint approval cycle (tenant approve/reopen flow)
ALTER TABLE public.complaints
  ADD COLUMN IF NOT EXISTS response text,
  ADD COLUMN IF NOT EXISTS response_ar text,
  ADD COLUMN IF NOT EXISTS resolved_by_id uuid REFERENCES public.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS tenant_approved_at timestamptz,
  ADD COLUMN IF NOT EXISTS reopened_count integer NOT NULL DEFAULT 0;
