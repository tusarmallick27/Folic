import { supabase } from '../lib/supabase';
import type {
  DocumentHistoryEntry,
  DocumentHistoryEventType,
  SavedStudyArtifact,
  StudyArtifactType,
  SupportedLanguage,
} from '../types/folic';
import type {
  ExtractedPdfPage,
  QuickActionKind,
  QuickActionOutput,
  WorkspaceCitation,
  WorkspaceDocument,
  WorkspaceMessage,
} from '../utils/pdfProcessor';

export const FOLIC_STORAGE_BUCKET = 'folic-documents';

function sanitizeFileName(fileName: string): string {
  const cleaned = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^_+/, '');
  return cleaned || 'document.pdf';
}

function formatTimeLabel(isoString?: string | null): string {
  if (!isoString) return 'Just now';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Just now';
  return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

function normalizeLanguage(value: unknown): SupportedLanguage {
  if (
    value === 'Spanish' ||
    value === 'French' ||
    value === 'German' ||
    value === 'Japanese' ||
    value === 'Hindi'
  ) {
    return value;
  }
  return 'English';
}

export interface DashboardFetchResult {
  documents: WorkspaceDocument[];
  artifacts: SavedStudyArtifact[];
  history: DocumentHistoryEntry[];
}

export async function uploadPdfToPrivateStorage(
  userId: string,
  docId: string,
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  onProgress?.(15);
  const safeName = sanitizeFileName(file.name);
  const storagePath = `${userId}/${docId}/${safeName}`;

  onProgress?.(45);
  const { error } = await supabase.storage
    .from(FOLIC_STORAGE_BUCKET)
    .upload(storagePath, file, {
      contentType: 'application/pdf',
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    throw new Error(error.message || 'Failed to upload PDF to private storage.');
  }

  onProgress?.(100);
  return storagePath;
}

export async function downloadDocumentPdfBytes(storagePath: string): Promise<Uint8Array> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }
  const { data, error } = await supabase.storage
    .from(FOLIC_STORAGE_BUCKET)
    .download(storagePath);

  if (error || !data) {
    throw new Error(error?.message || 'Unable to load PDF from private storage.');
  }

  const buffer = await data.arrayBuffer();
  return new Uint8Array(buffer);
}

export async function saveDocumentRecord(params: {
  id: string;
  userId: string;
  title: string;
  fileName: string;
  storagePath: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  pageCount: number;
  language: SupportedLanguage;
  pages: ExtractedPdfPage[];
}): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { error } = await supabase.from('folic_documents').insert({
    id: params.id,
    user_id: params.userId,
    title: params.title,
    file_name: params.fileName,
    storage_path: params.storagePath,
    file_size_bytes: params.fileSizeBytes,
    file_size_label: params.fileSizeLabel,
    page_count: params.pageCount,
    language: params.language,
    pages_content: params.pages,
    analysis_status: 'analyzing',
  });

  if (error) {
    throw new Error(error.message || 'Could not save document metadata.');
  }

  await logDocumentHistory({
    userId: params.userId,
    documentId: params.id,
    documentTitle: params.title,
    eventType: 'uploaded',
    detail: `${params.pageCount} ${params.pageCount === 1 ? 'page' : 'pages'} · ${params.fileSizeLabel}`,
  });
}

export async function updateDocumentAnalysis(params: {
  userId: string;
  documentId: string;
  overview?: string;
  suggestedQuestions?: string[];
  analysisStatus: 'analyzing' | 'ready' | 'error';
  analysisError?: string | null;
}): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase
    .from('folic_documents')
    .update({
      overview: params.overview ?? null,
      suggested_questions: params.suggestedQuestions ?? [],
      analysis_status: params.analysisStatus,
      analysis_error: params.analysisError ?? null,
    })
    .eq('id', params.documentId)
    .eq('user_id', params.userId);

  if (error) {
    console.warn('Failed to update document analysis in Supabase:', error.message);
  }
}

export async function updateDocumentLanguage(
  userId: string,
  documentId: string,
  language: SupportedLanguage
): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('folic_documents')
    .update({ language })
    .eq('id', documentId)
    .eq('user_id', userId);
}

export async function touchDocumentOpened(
  userId: string,
  documentId: string,
  documentTitle: string
): Promise<void> {
  if (!supabase) return;
  await supabase
    .from('folic_documents')
    .update({ last_opened_at: new Date().toISOString() })
    .eq('id', documentId)
    .eq('user_id', userId);

  await logDocumentHistory({
    userId,
    documentId,
    documentTitle,
    eventType: 'opened',
    detail: 'Opened in FOLIC Reader',
  });
}

export async function saveChatMessage(params: {
  userId: string;
  documentId: string;
  documentTitle: string;
  message: WorkspaceMessage;
}): Promise<void> {
  if (!supabase) return;

  const { error } = await supabase.from('folic_chat_messages').insert({
    id: params.message.id,
    user_id: params.userId,
    document_id: params.documentId,
    role: params.message.role,
    content: params.message.content,
    citations: params.message.citations ?? [],
    follow_up_questions: params.message.followUpQuestions ?? [],
    created_at: params.message.createdAt,
  });

  if (error) {
    throw new Error(error.message || 'Could not save chat message.');
  }

  if (params.message.role === 'assistant') {
    await logDocumentHistory({
      userId: params.userId,
      documentId: params.documentId,
      documentTitle: params.documentTitle,
      eventType: 'chatted',
      detail: params.message.content.slice(0, 110),
    });
  }
}

export async function saveStudyArtifact(params: {
  userId: string;
  documentId: string;
  documentTitle: string;
  artifactType: StudyArtifactType;
  payload: unknown;
}): Promise<SavedStudyArtifact | null> {
  if (!supabase) return null;

  const labelMap: Record<StudyArtifactType, string> = {
    summarize: 'Structured Summary',
    flashcards: 'Flashcard Deck',
    quiz: 'Comprehension Quiz',
    keypoints: 'Key Points',
    explain_simply: 'Plain Explanation',
  };

  const title = `${params.documentTitle} — ${labelMap[params.artifactType]}`;

  const { data, error } = await supabase
    .from('folic_study_artifacts')
    .upsert(
      {
        user_id: params.userId,
        document_id: params.documentId,
        artifact_type: params.artifactType,
        title,
        payload: params.payload,
      },
      { onConflict: 'document_id,artifact_type' }
    )
    .select('id, document_id, artifact_type, title, payload, updated_at')
    .single();

  if (error) {
    throw new Error(error.message || 'Could not save study artifact.');
  }

  const eventMap: Record<StudyArtifactType, DocumentHistoryEventType> = {
    summarize: 'summarized',
    flashcards: 'flashcards_created',
    quiz: 'quiz_created',
    keypoints: 'study_action',
    explain_simply: 'study_action',
  };

  await logDocumentHistory({
    userId: params.userId,
    documentId: params.documentId,
    documentTitle: params.documentTitle,
    eventType: eventMap[params.artifactType],
    detail: labelMap[params.artifactType],
  });

  return {
    id: data.id,
    documentId: data.document_id,
    documentTitle: params.documentTitle,
    artifactType: data.artifact_type as StudyArtifactType,
    title: data.title,
    payload: data.payload,
    updatedAt: data.updated_at,
  };
}

export async function logDocumentHistory(params: {
  userId: string;
  documentId: string | null;
  documentTitle: string;
  eventType: DocumentHistoryEventType;
  detail?: string | null;
}): Promise<void> {
  if (!supabase) return;
  await supabase.from('folic_document_history').insert({
    user_id: params.userId,
    document_id: params.documentId,
    document_title: params.documentTitle,
    event_type: params.eventType,
    detail: params.detail ?? null,
  });
}

export async function deleteUserDocument(params: {
  userId: string;
  documentId: string;
  storagePath?: string;
}): Promise<void> {
  if (!supabase) return;

  if (params.storagePath) {
    const { error: storageError } = await supabase.storage
      .from(FOLIC_STORAGE_BUCKET)
      .remove([params.storagePath]);
    if (storageError) {
      console.warn('Storage file cleanup warning:', storageError.message);
    }
  }

  const { error } = await supabase
    .from('folic_documents')
    .delete()
    .eq('id', params.documentId)
    .eq('user_id', params.userId);

  if (error) {
    throw new Error(error.message || 'Could not delete document.');
  }
}

export async function deleteStudyArtifact(userId: string, artifactId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('folic_study_artifacts')
    .delete()
    .eq('id', artifactId)
    .eq('user_id', userId);
  if (error) {
    throw new Error(error.message || 'Could not delete saved item.');
  }
}

export async function fetchUserDashboardData(userId: string): Promise<DashboardFetchResult> {
  if (!supabase) {
    return { documents: [], artifacts: [], history: [] };
  }

  const [docsRes, msgsRes, artifactsRes, historyRes] = await Promise.all([
    supabase
      .from('folic_documents')
      .select(
        'id, title, file_name, storage_path, file_size_bytes, file_size_label, page_count, language, overview, suggested_questions, pages_content, analysis_status, analysis_error, last_opened_at, created_at'
      )
      .eq('user_id', userId)
      .order('last_opened_at', { ascending: false }),
    supabase
      .from('folic_chat_messages')
      .select('id, document_id, role, content, citations, follow_up_questions, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: true }),
    supabase
      .from('folic_study_artifacts')
      .select('id, document_id, artifact_type, title, payload, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false }),
    supabase
      .from('folic_document_history')
      .select('id, document_id, document_title, event_type, detail, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(60),
  ]);

  if (docsRes.error) {
    throw new Error(docsRes.error.message || 'Unable to fetch documents.');
  }

  const messagesByDoc = new Map<string, WorkspaceMessage[]>();
  for (const row of msgsRes.data ?? []) {
    const docId = String(row.document_id);
    const list = messagesByDoc.get(docId) ?? [];
    list.push({
      id: String(row.id),
      role: row.role === 'user' ? 'user' : 'assistant',
      content: String(row.content ?? ''),
      citations: Array.isArray(row.citations) ? (row.citations as WorkspaceCitation[]) : [],
      followUpQuestions: Array.isArray(row.follow_up_questions)
        ? (row.follow_up_questions as string[])
        : [],
      createdAt: String(row.created_at),
    });
    messagesByDoc.set(docId, list);
  }

  const docTitleById = new Map<string, string>();
  const quickOutputsByDoc = new Map<
    string,
    Partial<Record<QuickActionKind, QuickActionOutput>>
  >();

  for (const row of docsRes.data ?? []) {
    docTitleById.set(String(row.id), String(row.title));
  }

  const artifacts: SavedStudyArtifact[] = [];
  for (const row of artifactsRes.data ?? []) {
    const docId = String(row.document_id);
    const artifactType = row.artifact_type as StudyArtifactType;
    const outputMap = quickOutputsByDoc.get(docId) ?? {};
    outputMap[artifactType] = {
      action: artifactType,
      generatedAt: String(row.updated_at),
      data: row.payload,
    };
    quickOutputsByDoc.set(docId, outputMap);

    artifacts.push({
      id: String(row.id),
      documentId: docId,
      documentTitle: docTitleById.get(docId) ?? 'Saved Document',
      artifactType,
      title: String(row.title || ''),
      payload: row.payload,
      updatedAt: String(row.updated_at),
    });
  }

  const documents: WorkspaceDocument[] = (docsRes.data ?? []).map((row) => {
    const docId = String(row.id);
    const rawPages = Array.isArray(row.pages_content)
      ? (row.pages_content as ExtractedPdfPage[])
      : [];
    const status =
      row.analysis_status === 'analyzing' || row.analysis_status === 'error'
        ? row.analysis_status
        : 'ready';

    return {
      id: docId,
      title: String(row.title),
      fileName: String(row.file_name),
      storagePath: String(row.storage_path),
      fileSizeBytes: Number(row.file_size_bytes ?? 0),
      fileSizeLabel: String(row.file_size_label),
      pageCount: Number(row.page_count ?? Math.max(1, rawPages.length)),
      uploadedAt: formatTimeLabel(row.created_at),
      lastOpenedAt: row.last_opened_at ? String(row.last_opened_at) : undefined,
      pages: rawPages,
      pdfBytes: null,
      overview: typeof row.overview === 'string' ? row.overview : undefined,
      suggestedQuestions: Array.isArray(row.suggested_questions)
        ? (row.suggested_questions as string[])
        : [],
      messages: messagesByDoc.get(docId) ?? [],
      quickOutputs: quickOutputsByDoc.get(docId) ?? {},
      language: normalizeLanguage(row.language),
      analysisStatus: status,
      analysisError: typeof row.analysis_error === 'string' ? row.analysis_error : undefined,
    };
  });

  const history: DocumentHistoryEntry[] = (historyRes.data ?? []).map((row) => ({
    id: String(row.id),
    documentId: row.document_id ? String(row.document_id) : null,
    documentTitle: String(row.document_title),
    eventType: row.event_type as DocumentHistoryEventType,
    detail: typeof row.detail === 'string' ? row.detail : null,
    createdAt: String(row.created_at),
  }));

  return { documents, artifacts, history };
}
