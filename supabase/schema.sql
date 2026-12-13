-- FOLIC — Complete Supabase Database, RLS, Triggers, and Private Storage Migration
-- Run this script in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query).

-- Extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Profiles Table (synced automatically with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  avatar_url text,
  preferred_language text NOT NULL DEFAULT 'English',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
CREATE POLICY "Users can view their own profile"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
CREATE POLICY "Users can insert their own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
CREATE POLICY "Users can update their own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Generic updated_at trigger helper
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_profiles_updated ON public.profiles;
CREATE TRIGGER on_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile row when a user signs up via Email or Google OAuth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  resolved_name text;
  resolved_avatar text;
BEGIN
  resolved_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'name'), ''),
    NULLIF(SPLIT_PART(COALESCE(NEW.email, ''), '@', 1), ''),
    'FOLIC Reader'
  );

  resolved_avatar := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'avatar_url'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'picture'), '')
  );

  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (
    NEW.id,
    resolved_name,
    COALESCE(NEW.email, ''),
    resolved_avatar
  )
  ON CONFLICT (id) DO UPDATE
  SET
    email = EXCLUDED.email,
    full_name = CASE
      WHEN public.profiles.full_name = '' THEN EXCLUDED.full_name
      ELSE public.profiles.full_name
    END,
    avatar_url = COALESCE(public.profiles.avatar_url, EXCLUDED.avatar_url),
    updated_at = timezone('utc', now());

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- 2. User PDF Documents Metadata Table
CREATE TABLE IF NOT EXISTS public.folic_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  file_name text NOT NULL,
  storage_path text NOT NULL,
  file_size_bytes bigint NOT NULL DEFAULT 0,
  file_size_label text NOT NULL,
  page_count integer NOT NULL DEFAULT 1,
  language text NOT NULL DEFAULT 'English',
  overview text,
  suggested_questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  pages_content jsonb NOT NULL DEFAULT '[]'::jsonb,
  analysis_status text NOT NULL DEFAULT 'ready'
    CHECK (analysis_status IN ('analyzing', 'ready', 'error')),
  analysis_error text,
  last_opened_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_folic_documents_user_opened
  ON public.folic_documents (user_id, last_opened_at DESC);

ALTER TABLE public.folic_documents ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own documents" ON public.folic_documents;
CREATE POLICY "Users can view their own documents"
  ON public.folic_documents
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own documents" ON public.folic_documents;
CREATE POLICY "Users can insert their own documents"
  ON public.folic_documents
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update their own documents" ON public.folic_documents;
CREATE POLICY "Users can update their own documents"
  ON public.folic_documents
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own documents" ON public.folic_documents;
CREATE POLICY "Users can delete their own documents"
  ON public.folic_documents
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS on_folic_documents_updated ON public.folic_documents;
CREATE TRIGGER on_folic_documents_updated
  BEFORE UPDATE ON public.folic_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 3. AI Chat Messages History Table
CREATE TABLE IF NOT EXISTS public.folic_chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.folic_documents(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant')),
  content text NOT NULL,
  citations jsonb NOT NULL DEFAULT '[]'::jsonb,
  follow_up_questions jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_folic_chat_doc_created
  ON public.folic_chat_messages (document_id, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_folic_chat_user_created
  ON public.folic_chat_messages (user_id, created_at DESC);

ALTER TABLE public.folic_chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own chat messages" ON public.folic_chat_messages;
CREATE POLICY "Users can view their own chat messages"
  ON public.folic_chat_messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own chat messages" ON public.folic_chat_messages;
CREATE POLICY "Users can insert their own chat messages"
  ON public.folic_chat_messages
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.folic_documents d
      WHERE d.id = document_id AND d.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own chat messages" ON public.folic_chat_messages;
CREATE POLICY "Users can delete their own chat messages"
  ON public.folic_chat_messages
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 4. Saved Summaries, Flashcards, Quizzes, Key Points, and Plain Explanations
CREATE TABLE IF NOT EXISTS public.folic_study_artifacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid NOT NULL REFERENCES public.folic_documents(id) ON DELETE CASCADE,
  artifact_type text NOT NULL
    CHECK (artifact_type IN ('summarize', 'quiz', 'flashcards', 'keypoints', 'explain_simply')),
  title text NOT NULL DEFAULT '',
  payload jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  CONSTRAINT unique_doc_artifact_type UNIQUE (document_id, artifact_type)
);

CREATE INDEX IF NOT EXISTS idx_folic_artifacts_user_updated
  ON public.folic_study_artifacts (user_id, updated_at DESC);

ALTER TABLE public.folic_study_artifacts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own study artifacts" ON public.folic_study_artifacts;
CREATE POLICY "Users can view their own study artifacts"
  ON public.folic_study_artifacts
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own study artifacts" ON public.folic_study_artifacts;
CREATE POLICY "Users can insert their own study artifacts"
  ON public.folic_study_artifacts
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.folic_documents d
      WHERE d.id = document_id AND d.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update their own study artifacts" ON public.folic_study_artifacts;
CREATE POLICY "Users can update their own study artifacts"
  ON public.folic_study_artifacts
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM public.folic_documents d
      WHERE d.id = document_id AND d.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own study artifacts" ON public.folic_study_artifacts;
CREATE POLICY "Users can delete their own study artifacts"
  ON public.folic_study_artifacts
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS on_folic_artifacts_updated ON public.folic_study_artifacts;
CREATE TRIGGER on_folic_artifacts_updated
  BEFORE UPDATE ON public.folic_study_artifacts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- 5. Document Activity History Table
CREATE TABLE IF NOT EXISTS public.folic_document_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  document_id uuid REFERENCES public.folic_documents(id) ON DELETE CASCADE,
  document_title text NOT NULL,
  event_type text NOT NULL
    CHECK (event_type IN ('uploaded', 'opened', 'chatted', 'summarized', 'flashcards_created', 'quiz_created', 'study_action')),
  detail text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX IF NOT EXISTS idx_folic_history_user_created
  ON public.folic_document_history (user_id, created_at DESC);

ALTER TABLE public.folic_document_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own document history" ON public.folic_document_history;
CREATE POLICY "Users can view their own document history"
  ON public.folic_document_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert their own document history" ON public.folic_document_history;
CREATE POLICY "Users can insert their own document history"
  ON public.folic_document_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete their own document history" ON public.folic_document_history;
CREATE POLICY "Users can delete their own document history"
  ON public.folic_document_history
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- 6. Private Storage Bucket (`folic-documents`) & Strict Folder-Scoped RLS
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'folic-documents',
  'folic-documents',
  false,
  20971520,
  ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE
SET
  public = false,
  file_size_limit = 20971520,
  allowed_mime_types = ARRAY['application/pdf'];

DROP POLICY IF EXISTS "Users can read their own PDFs in folic-documents" ON storage.objects;
CREATE POLICY "Users can read their own PDFs in folic-documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'folic-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can upload their own PDFs to folic-documents" ON storage.objects;
CREATE POLICY "Users can upload their own PDFs to folic-documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'folic-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can update their own PDFs in folic-documents" ON storage.objects;
CREATE POLICY "Users can update their own PDFs in folic-documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'folic-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'folic-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete their own PDFs from folic-documents" ON storage.objects;
CREATE POLICY "Users can delete their own PDFs from folic-documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'folic-documents'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
