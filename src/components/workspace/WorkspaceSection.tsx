import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  FileText,
  Lock,
  LogIn,
  MessageSquareText,
  PanelLeft,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import { useAuth } from '../../context/AuthContext';
import {
  deleteStudyArtifact,
  deleteUserDocument,
  downloadDocumentPdfBytes,
  fetchUserDashboardData,
  isSchemaMissingError,
  saveChatMessage,
  saveDocumentRecord,
  saveStudyArtifact,
  touchDocumentOpened,
  updateDocumentAnalysis,
  updateDocumentLanguage,
  uploadPdfToPrivateStorage,
} from '../../services/folicRepository';
import type {
  DashboardSection,
  DocumentHistoryEntry,
  SavedStudyArtifact,
  SupportedLanguage,
} from '../../types/folic';
import {
  processPdfFile,
  type QuickActionKind,
  type WorkspaceDocument,
  type WorkspaceMessage,
} from '../../utils/pdfProcessor';
import { EditorialKicker } from '../ui/Primitives';
import { FolicBrandedLoader, FolicLogo } from '../brand/FolicLogo';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { WorkspacePdfViewer } from './WorkspacePdfViewer';
import { WorkspaceAssistantPanel } from './WorkspaceAssistantPanel';
import { WorkspaceDashboardPanel } from './WorkspaceDashboardPanel';

interface WorkspaceSectionProps {
  isDedicatedDashboard?: boolean;
}

async function parseApiJson<T>(res: Response): Promise<T & { error?: string }> {
  const raw = await res.text();
  if (!raw) return {} as T & { error?: string };
  try {
    return JSON.parse(raw) as T & { error?: string };
  } catch {
    return { error: raw.slice(0, 200) } as T & { error?: string };
  }
}

export function WorkspaceSection({ isDedicatedDashboard = false }: WorkspaceSectionProps) {
  const {
    user,
    session,
    profile,
    authLoading,
    isConfigured,
    configMessage,
    projectStatus,
    openAuthModal,
    signInWithGoogle,
    updateProfile,
    updatePassword,
    signOut,
    navigateToRoute,
  } = useAuth();

  const [activeSection, setActiveSection] = useState<DashboardSection>('workspace');
  const [documents, setDocuments] = useState<WorkspaceDocument[]>([]);
  const [artifacts, setArtifacts] = useState<SavedStudyArtifact[]>([]);
  const [history, setHistory] = useState<DocumentHistoryEntry[]>([]);
  const [isLoadingDashboard, setIsLoadingDashboard] = useState<boolean>(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadStage, setUploadStage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [activeQuickLoading, setActiveQuickLoading] = useState<QuickActionKind | null>(null);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('English');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'viewer' | 'assistant'>('viewer');
  const [googleAuthPending, setGoogleAuthPending] = useState(false);

  const hiddenFileInputRef = useRef<HTMLInputElement | null>(null);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? null;

  useEffect(() => {
    if (profile?.preferredLanguage) {
      setSelectedLanguage(profile.preferredLanguage);
    }
  }, [profile?.preferredLanguage]);

  const hydratePdfIfNeeded = useCallback(async (doc: WorkspaceDocument) => {
    if (doc.pdfBytes || !doc.storagePath) return;

    setDocuments((prev) =>
      prev.map((d) => (d.id === doc.id ? { ...d, pdfLoading: true } : d))
    );

    try {
      const bytes = await downloadDocumentPdfBytes(doc.storagePath);
      setDocuments((prev) =>
        prev.map((d) =>
          d.id === doc.id ? { ...d, pdfBytes: bytes, pdfLoading: false } : d
        )
      );
    } catch {
      setDocuments((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, pdfLoading: false } : d))
      );
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!user || !isConfigured) {
      setDocuments([]);
      setArtifacts([]);
      setHistory([]);
      setActiveDocId(null);
      return;
    }

    setIsLoadingDashboard(true);
    setDashboardError(null);
    try {
      const data = await fetchUserDashboardData(user.id);
      setDocuments(data.documents);
      setArtifacts(data.artifacts);
      setHistory(data.history);

      if (data.documents.length > 0) {
        const firstDoc = data.documents[0];
        setActiveDocId((prev) =>
          prev && data.documents.some((d) => d.id === prev) ? prev : firstDoc.id
        );
        setSelectedLanguage(firstDoc.language);
        hydratePdfIfNeeded(firstDoc).catch(() => {});
      } else {
        setActiveDocId(null);
      }
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'Could not load your saved workspace archive.'
      );
    } finally {
      setIsLoadingDashboard(false);
    }
  }, [hydratePdfIfNeeded, isConfigured, user]);

  useEffect(() => {
    if (!authLoading) {
      loadDashboardData();
    }
  }, [authLoading, loadDashboardData]);

  const getApiHeaders = () => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (session?.access_token) {
      headers.Authorization = `Bearer ${session.access_token}`;
    }
    return headers;
  };

  const handleUploadFile = async (file: File) => {
    if (!user) {
      openAuthModal('signin', '/dashboard');
      return;
    }

    setUploadError(null);
    setAssistantError(null);
    setDashboardError(null);
    setIsUploading(true);
    setUploadProgress(10);
    setUploadStage('Extracting PDF Pages');

    try {
      const processed = await processPdfFile(file);
      const newId = crypto.randomUUID();
      setUploadProgress(35);
      setUploadStage('Uploading to Private Storage');

      const storagePath = await uploadPdfToPrivateStorage(
        user.id,
        newId,
        file,
        (pct) => {
          const mapped = Math.round(35 + pct * 0.52);
          setUploadProgress(mapped);
          setUploadStage(`Uploading to Private Storage (${pct}%)`);
        }
      );

      setUploadProgress(88);
      setUploadStage('Saving Document Archive');

      try {
        await saveDocumentRecord({
          id: newId,
          userId: user.id,
          title: processed.title,
          fileName: processed.fileName,
          storagePath,
          fileSizeBytes: file.size,
          fileSizeLabel: processed.fileSizeLabel,
          pageCount: processed.pageCount,
          language: selectedLanguage,
          pages: processed.pages,
        });
      } catch (dbErr) {
        // Clean up orphan storage file if database record fails
        await deleteUserDocument({ userId: user.id, documentId: newId, storagePath }).catch(
          () => {}
        );
        throw dbErr;
      }

      setUploadProgress(100);

      const nowLabel = new Date().toLocaleDateString([], { month: 'short', day: 'numeric' });
      const newDoc: WorkspaceDocument = {
        id: newId,
        title: processed.title,
        fileName: processed.fileName,
        fileSizeLabel: processed.fileSizeLabel,
        fileSizeBytes: file.size,
        storagePath,
        pageCount: processed.pageCount,
        uploadedAt: nowLabel,
        pages: processed.pages,
        pdfBytes: processed.pdfBytes,
        pdfBase64: processed.pdfBase64,
        suggestedQuestions: [],
        messages: [],
        quickOutputs: {},
        language: selectedLanguage,
        analysisStatus: 'analyzing',
      };

      setDocuments((prev) => [newDoc, ...prev]);
      setHistory((prev) => [
        {
          id: `hist-${Date.now()}`,
          documentId: newId,
          documentTitle: processed.title,
          eventType: 'uploaded',
          detail: `${processed.pageCount} ${processed.pageCount === 1 ? 'page' : 'pages'} · ${processed.fileSizeLabel}`,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setActiveDocId(newId);
      setActiveSection('workspace');
      setCurrentPage(1);
      setIsUploading(false);
      setUploadProgress(null);
      setUploadStage(null);

      // Call server-side Gemini analyze endpoint
      try {
        const res = await fetch('/api/folic/analyze', {
          method: 'POST',
          headers: getApiHeaders(),
          body: JSON.stringify({
            title: newDoc.title,
            pages: newDoc.pages,
            pdfBase64: newDoc.pdfBase64,
          }),
        });
        const data = await parseApiJson<{
          overview?: string;
          suggestedQuestions?: string[];
        }>(res);

        if (!res.ok) {
          throw new Error(data.error || 'Could not analyze PDF with AI.');
        }

        const overview = data.overview ?? '';
        const suggestedQuestions = data.suggestedQuestions ?? [];

        setDocuments((prev) =>
          prev.map((d) =>
            d.id === newId
              ? {
                  ...d,
                  overview,
                  suggestedQuestions,
                  analysisStatus: 'ready',
                }
              : d
          )
        );

        await updateDocumentAnalysis({
          userId: user.id,
          documentId: newId,
          overview,
          suggestedQuestions,
          analysisStatus: 'ready',
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Analysis failed.';
        setAssistantError(msg);
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === newId ? { ...d, analysisStatus: 'error', analysisError: msg } : d
          )
        );
        await updateDocumentAnalysis({
          userId: user.id,
          documentId: newId,
          analysisStatus: 'error',
          analysisError: msg,
        });
      }
    } catch (err) {
      setIsUploading(false);
      setUploadProgress(null);
      setUploadStage(null);
      setUploadError(err instanceof Error ? err.message : 'Unable to upload this PDF.');
    }
  };

  const handleSelectDocument = (id: string, targetPage = 1) => {
    setActiveDocId(id);
    setActiveSection('workspace');
    setCurrentPage(targetPage);
    setMobilePane('viewer');
    setAssistantError(null);
    const targetDoc = documents.find((d) => d.id === id);
    if (targetDoc) {
      setSelectedLanguage(targetDoc.language);
      hydratePdfIfNeeded(targetDoc).catch(() => {});
      if (user) {
        touchDocumentOpened(user.id, targetDoc.id, targetDoc.title).catch(() => {});
      }
    }
  };

  const handleRemoveDocument = async (id: string) => {
    if (!user) return;
    const targetDoc = documents.find((d) => d.id === id);
    setDashboardError(null);

    try {
      await deleteUserDocument({
        userId: user.id,
        documentId: id,
        storagePath: targetDoc?.storagePath,
      });

      setDocuments((prev) => {
        const next = prev.filter((d) => d.id !== id);
        if (activeDocId === id) {
          const nextDoc = next.length > 0 ? next[0] : null;
          setActiveDocId(nextDoc ? nextDoc.id : null);
          setCurrentPage(1);
          if (nextDoc) {
            hydratePdfIfNeeded(nextDoc).catch(() => {});
          }
        }
        return next;
      });
      setArtifacts((prev) => prev.filter((a) => a.documentId !== id));
      setHistory((prev) => prev.filter((h) => h.documentId !== id));
    } catch (err) {
      setDashboardError(
        err instanceof Error ? err.message : 'Could not remove document from storage.'
      );
    }
  };

  const handleDeleteArtifact = async (artifactId: string) => {
    if (!user) return;
    const target = artifacts.find((a) => a.id === artifactId);
    await deleteStudyArtifact(user.id, artifactId);
    setArtifacts((prev) => prev.filter((a) => a.id !== artifactId));
    if (target) {
      setDocuments((prev) =>
        prev.map((doc) => {
          if (doc.id !== target.documentId) return doc;
          const nextQuick = { ...doc.quickOutputs };
          delete nextQuick[target.artifactType];
          return { ...doc, quickOutputs: nextQuick };
        })
      );
    }
  };

  const handleChangeLanguage = async (lang: SupportedLanguage) => {
    setSelectedLanguage(lang);
    if (activeDocId && user) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === activeDocId ? { ...d, language: lang } : d))
      );
      await updateDocumentLanguage(user.id, activeDocId, lang).catch(() => {});
    }
  };

  const handleSendMessage = async (question: string) => {
    if (!activeDoc || !user) return;
    setAssistantError(null);

    const userMessage: WorkspaceMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    };

    const targetId = activeDoc.id;
    const targetTitle = activeDoc.title;
    const historySnapshot = activeDoc.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === targetId ? { ...d, messages: [...d.messages, userMessage] } : d
      )
    );
    setIsChatLoading(true);

    saveChatMessage({
      userId: user.id,
      documentId: targetId,
      documentTitle: targetTitle,
      message: userMessage,
    }).catch(() => {});

    try {
      const res = await fetch('/api/folic/chat', {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify({
          title: activeDoc.title,
          question,
          pages: activeDoc.pages,
          pdfBase64: activeDoc.pdfBase64,
          history: historySnapshot,
          language: selectedLanguage,
        }),
      });
      const data = await parseApiJson<{
        answer?: string;
        citations?: Array<{ pageNumber: number; excerpt: string }>;
        followUpQuestions?: string[];
      }>(res);

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI response.');
      }

      const assistantMessage: WorkspaceMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.answer ?? 'No answer returned.',
        citations: data.citations ?? [],
        followUpQuestions: data.followUpQuestions ?? [],
        createdAt: new Date().toISOString(),
      };

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === targetId ? { ...d, messages: [...d.messages, assistantMessage] } : d
        )
      );

      await saveChatMessage({
        userId: user.id,
        documentId: targetId,
        documentTitle: targetTitle,
        message: assistantMessage,
      });

      setHistory((prev) => [
        {
          id: `hist-chat-${Date.now()}`,
          documentId: targetId,
          documentTitle: targetTitle,
          eventType: 'chatted',
          detail: assistantMessage.content.slice(0, 110),
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    } catch (err) {
      setAssistantError(
        err instanceof Error ? err.message : 'Unable to reach FOLIC AI service.'
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunQuickAction = async (action: QuickActionKind) => {
    if (!activeDoc || !user) return;
    setAssistantError(null);
    setActiveQuickLoading(action);
    const targetId = activeDoc.id;
    const targetTitle = activeDoc.title;

    try {
      const res = await fetch('/api/folic/action', {
        method: 'POST',
        headers: getApiHeaders(),
        body: JSON.stringify({
          action,
          title: activeDoc.title,
          pages: activeDoc.pages,
          pdfBase64: activeDoc.pdfBase64,
          language: selectedLanguage,
        }),
      });
      const data = await parseApiJson<{
        action?: QuickActionKind;
        result?: unknown;
      }>(res);

      if (!res.ok) {
        throw new Error(data.error || 'Could not complete quick action.');
      }

      const generatedAt = new Date().toISOString();

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === targetId
            ? {
                ...d,
                quickOutputs: {
                  ...d.quickOutputs,
                  [action]: {
                    action,
                    generatedAt,
                    data: data.result,
                  },
                },
              }
            : d
        )
      );

      const savedArtifact = await saveStudyArtifact({
        userId: user.id,
        documentId: targetId,
        documentTitle: targetTitle,
        artifactType: action,
        payload: data.result,
      });

      if (savedArtifact) {
        setArtifacts((prev) => {
          const filtered = prev.filter(
            (a) => !(a.documentId === targetId && a.artifactType === action)
          );
          return [savedArtifact, ...filtered];
        });
      }
    } catch (err) {
      setAssistantError(
        err instanceof Error ? err.message : 'Quick action request failed.'
      );
    } finally {
      setActiveQuickLoading(null);
    }
  };

  const handleJumpToPage = (page: number) => {
    if (!activeDoc) return;
    const clamped = Math.max(1, Math.min(page, activeDoc.pageCount));
    setCurrentPage(clamped);
    setMobilePane('viewer');
  };

  const sidebarCounts = useMemo(
    () => ({
      documents: documents.length,
      chats: documents.reduce((acc, d) => acc + d.messages.length, 0),
      summaries: artifacts.filter((a) => a.artifactType === 'summarize').length,
      flashcards: artifacts.filter((a) => a.artifactType === 'flashcards').length,
      quizzes: artifacts.filter((a) => a.artifactType === 'quiz').length,
      history: history.length,
    }),
    [artifacts, documents, history.length]
  );

  return (
    <section
      id="workspace"
      aria-label="FOLIC AI Document Workspace and Dashboard"
      className={`relative w-full bg-[#E8CEAA]/28 scroll-mt-20 ${
        isDedicatedDashboard ? 'py-10 md:py-14 flex-1' : 'py-16 md:py-24'
      }`}
    >
      <input
        ref={hiddenFileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleUploadFile(f);
          e.target.value = '';
        }}
        className="sr-only"
        aria-label="Select new PDF document"
      />

      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 md:px-10">
        {isDedicatedDashboard && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#064D3B]/12 pb-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateToRoute('/');
              }}
              aria-label="FOLIC — Return to homepage"
              className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#064D3B]"
            >
              <FolicLogo variant="dark" size="sm" animated={false} />
            </a>
            <button
              type="button"
              onClick={() => navigateToRoute('/')}
              className="inline-flex items-center gap-2 rounded-full border border-[#064D3B]/25 bg-[#FAF7F1] px-4 py-2 text-xs font-semibold text-[#064D3B] hover:bg-[#064D3B] hover:text-[#F5F0E6] transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to FOLIC Overview</span>
            </button>
          </div>
        )}

        {/* Section Intro */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: FOLIC_MOTION.easeEditorial }}
          className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="space-y-2.5">
            <EditorialKicker index="05" label="Private Workspace & Dashboard" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl">
              {user
                ? 'Your Private FOLIC Library & AI Studio'
                : 'Read, Query, and Save in Your Private Archive'}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#242722]/75">
            Upload PDFs to private Supabase storage, search extracted pages, chat with citations,
            and persist summaries, flashcards, and quizzes to your account.
          </p>
        </motion.div>

        {dashboardError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#985A40]/35 bg-[#FAF7F1] px-4 py-3 text-xs text-[#985A40]"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {isSchemaMissingError(dashboardError)
                  ? `${dashboardError} — Run supabase/schema.sql in your Supabase SQL Editor to provision all tables, RLS policies, and the private folic-documents bucket.`
                  : dashboardError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setDashboardError(null)}
              className="font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {user &&
          isConfigured &&
          projectStatus &&
          projectStatus.reachable &&
          !projectStatus.tablesReady &&
          projectStatus.missingTables.length > 0 && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#985A40]/35 bg-[#FAF7F1] px-4 py-3 text-xs text-[#985A40]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Missing Supabase tables ({projectStatus.missingTables.join(', ')}). Execute{' '}
                <code className="font-mono font-semibold">supabase/schema.sql</code> in your
                Supabase SQL Editor to activate persistent profiles, document history, and private{' '}
                <code className="font-mono font-semibold">folic-documents</code> storage.
              </span>
            </div>
          )}

        {/* Auth Loading Skeleton (prevents flicker before session restoration finishes) */}
        {authLoading ? (
          <div
            aria-label="Checking session"
            className="flex h-[560px] w-full flex-col items-center justify-center rounded-[26px] border border-[#07382E]/20 bg-[#F5F0E6] p-8 text-center"
          >
            <FolicBrandedLoader label="Restoring your FOLIC session..." variant="dark" />
          </div>
        ) : !user ? (
          /* Protected Access Gate when signed out */
          <div className="relative overflow-hidden rounded-[26px] border border-[#07382E]/22 bg-[#07382E] p-8 sm:p-12 text-[#F5F0E6] shadow-[0_30px_70px_-24px_rgba(7,56,46,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(140,169,138,0.18),transparent_48%),radial-gradient(circle_at_85%_80%,rgba(184,121,84,0.15),transparent_45%)]"
            />
            <div className="relative z-10 mx-auto max-w-2xl text-center space-y-5">
              <div className="flex flex-col items-center gap-3">
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToRoute('/');
                  }}
                  aria-label="FOLIC — Knowledge, Beautifully Understood"
                  className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
                >
                  <FolicLogo variant="light" size="lg" showTagline animated={false} />
                </a>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B5C9A5]">
                  <Lock className="h-3.5 w-3.5 text-[#E8CEAA]" />
                  <span>Protected Document Archive</span>
                </span>
              </div>

              <h3 className="font-display text-2xl font-semibold text-[#E8CEAA] sm:text-3xl">
                Sign In to Unlock Your Protected Workspace
              </h3>

              <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#F5F0E6]/82">
                Your uploaded PDFs, AI chat threads, page citations, saved summaries, flashcard
                decks, and quizzes are stored privately under your account with Row Level Security.
              </p>

              {!isConfigured && configMessage && (
                <div className="mx-auto max-w-lg rounded-xl border border-[#E8CEAA]/35 bg-[#064D3B]/90 px-4 py-3 text-left text-xs leading-relaxed text-[#E8CEAA]">
                  {configMessage}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => openAuthModal('signin', '/dashboard')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#E8CEAA] px-6 py-2.5 text-sm font-semibold text-[#242722] transition-colors hover:bg-[#F5F0E6] cursor-pointer"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </button>

                <button
                  type="button"
                  onClick={() => openAuthModal('signup', '/dashboard')}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#B5C9A5]/35 bg-[#064D3B] px-6 py-2.5 text-sm font-semibold text-[#F5F0E6] transition-colors hover:border-[#E8CEAA] cursor-pointer"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Create Account</span>
                </button>

                <button
                  type="button"
                  disabled={!isConfigured || googleAuthPending}
                  onClick={async () => {
                    setGoogleAuthPending(true);
                    try {
                      await signInWithGoogle();
                    } catch (err) {
                      setDashboardError(
                        err instanceof Error ? err.message : 'Google sign-in unavailable.'
                      );
                      setGoogleAuthPending(false);
                    }
                  }}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#E8CEAA]/40 bg-transparent px-5 py-2.5 text-sm font-medium text-[#E8CEAA] transition-colors hover:bg-[#064D3B] disabled:opacity-45 cursor-pointer"
                >
                  <span>
                    {googleAuthPending ? 'Connecting Google...' : 'Continue with Google'}
                  </span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-5 pt-4 text-xs text-[#B5C9A5]/85">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#E8CEAA]" />
                  <span>Private folic-documents storage</span>
                </span>
                <span>·</span>
                <span>Owner-only database policies</span>
                <span>·</span>
                <span>Cross-session persistence</span>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Workspace Top Controls */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#064D3B] px-4 py-2 text-xs font-semibold text-[#F5F0E6] cursor-pointer"
              >
                <PanelLeft className="h-4 w-4" />
                <span>Menu &amp; Docs ({documents.length})</span>
              </button>

              {activeSection === 'workspace' && (
                <div className="flex items-center rounded-xl border border-[#242722]/15 bg-[#FAF7F1] p-1">
                  <button
                    type="button"
                    onClick={() => setMobilePane('viewer')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      mobilePane === 'viewer'
                        ? 'bg-[#064D3B] text-[#F5F0E6]'
                        : 'text-[#242722]/75'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Document</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobilePane('assistant')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      mobilePane === 'assistant'
                        ? 'bg-[#064D3B] text-[#F5F0E6]'
                        : 'text-[#242722]/75'
                    }`}
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    <span>AI Assistant</span>
                  </button>
                </div>
              )}
            </div>

            {/* Interactive Botanical Application Shell */}
            <div className="relative flex h-[760px] w-full overflow-hidden rounded-[26px] border border-[#07382E]/20 bg-[#F5F0E6] shadow-[0_30px_70px_-24px_rgba(7,56,46,0.34)]">
              {/* Desktop Left Forest-Green Sidebar */}
              <div className="hidden lg:block lg:w-[258px] lg:shrink-0 border-r border-[#B5C9A5]/15">
                <WorkspaceSidebar
                  activeSection={activeSection}
                  onSelectSection={setActiveSection}
                  documents={documents}
                  activeDocId={activeDocId}
                  onSelectDocument={(id) => handleSelectDocument(id)}
                  onRemoveDocument={handleRemoveDocument}
                  onNewDocument={() => hiddenFileInputRef.current?.click()}
                  profile={profile}
                  onSignOut={signOut}
                  counts={sidebarCounts}
                  onNavigateHome={() => navigateToRoute('/')}
                />
              </div>

              {/* Mobile Sidebar Drawer */}
              {mobileSidebarOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                  <div
                    className="absolute inset-0 bg-[#07382E]/70"
                    onClick={() => setMobileSidebarOpen(false)}
                    aria-hidden="true"
                  />
                  <div className="relative z-10 h-full w-72 max-w-[84vw] shadow-2xl">
                    <WorkspaceSidebar
                      activeSection={activeSection}
                      onSelectSection={setActiveSection}
                      documents={documents}
                      activeDocId={activeDocId}
                      onSelectDocument={(id) => handleSelectDocument(id)}
                      onRemoveDocument={handleRemoveDocument}
                      onNewDocument={() => hiddenFileInputRef.current?.click()}
                      profile={profile}
                      onSignOut={signOut}
                      counts={sidebarCounts}
                      onNavigateHome={() => navigateToRoute('/')}
                      onCloseMobile={() => setMobileSidebarOpen(false)}
                    />
                  </div>
                </div>
              )}

              {activeSection === 'workspace' ? (
                <>
                  {/* Center Panel: PDF Viewer & Extracted Content */}
                  <div
                    className={`min-w-0 flex-1 border-r border-[#242722]/10 ${
                      mobilePane === 'viewer' ? 'block' : 'hidden lg:block'
                    }`}
                  >
                    <WorkspacePdfViewer
                      documentItem={activeDoc}
                      currentPage={currentPage}
                      onChangePage={setCurrentPage}
                      onUploadFile={handleUploadFile}
                      isUploading={isUploading}
                      uploadProgress={uploadProgress}
                      uploadStage={uploadStage}
                      uploadError={uploadError}
                    />
                  </div>

                  {/* Right Panel: AI Chat Assistant, Quick Actions & Citations */}
                  <div
                    className={`w-full lg:w-[390px] xl:w-[420px] shrink-0 ${
                      mobilePane === 'assistant' ? 'block' : 'hidden lg:block'
                    }`}
                  >
                    <WorkspaceAssistantPanel
                      documentItem={activeDoc}
                      onSendMessage={handleSendMessage}
                      onRunQuickAction={handleRunQuickAction}
                      onJumpToPage={handleJumpToPage}
                      isChatLoading={isChatLoading}
                      activeQuickLoading={activeQuickLoading}
                      errorMessage={assistantError}
                      onDismissError={() => setAssistantError(null)}
                      onChangeLanguage={handleChangeLanguage}
                      selectedLanguage={selectedLanguage}
                    />
                  </div>
                </>
              ) : (
                <div className="min-w-0 flex-1">
                  <WorkspaceDashboardPanel
                    section={activeSection}
                    profile={profile}
                    documents={documents}
                    artifacts={artifacts}
                    history={history}
                    isLoadingData={isLoadingDashboard}
                    onSelectSection={setActiveSection}
                    onOpenDocument={handleSelectDocument}
                    onDeleteDocument={handleRemoveDocument}
                    onDeleteArtifact={handleDeleteArtifact}
                    onNewDocument={() => hiddenFileInputRef.current?.click()}
                    onUpdateProfile={updateProfile}
                    onUpdatePassword={updatePassword}
                    onSignOut={signOut}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
