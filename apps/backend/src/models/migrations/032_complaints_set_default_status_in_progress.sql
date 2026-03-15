-- New complaints default to in_progress (replaces pending)
ALTER TABLE public.complaints
  ALTER COLUMN status SET DEFAULT 'in_progress';
