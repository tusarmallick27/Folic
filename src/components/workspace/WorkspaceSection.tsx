import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { PanelLeft, FileText, MessageSquareText } from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import type { SupportedLanguage } from '../../types/folic';
import {
  processPdfFile,
  type QuickActionKind,
  type WorkspaceDocument,
  type WorkspaceMessage,
} from '../../utils/pdfProcessor';
import { EditorialKicker } from '../ui/Primitives';
import { WorkspaceSidebar } from './WorkspaceSidebar';
import { WorkspacePdfViewer } from './WorkspacePdfViewer';
import { WorkspaceAssistantPanel } from './WorkspaceAssistantPanel';

export function WorkspaceSection() {
  const [documents, setDocuments] = useState<WorkspaceDocument[]>([]);
  const [activeDocId, setActiveDocId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [activeQuickLoading, setActiveQuickLoading] = useState<QuickActionKind | null>(null);
  const [assistantError, setAssistantError] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>('English');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobilePane, setMobilePane] = useState<'viewer' | 'assistant'>('viewer');

  const hiddenFileInputRef = useRef<HTMLInputElement | null>(null);

  const activeDoc = documents.find((d) => d.id === activeDocId) ?? null;

  const handleUploadFile = async (file: File) => {
    setUploadError(null);
    setAssistantError(null);
    setIsUploading(true);

    try {
      const processed = await processPdfFile(file);
      const newId = `doc-${Date.now()}`;
      const nowLabel = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newDoc: WorkspaceDocument = {
        id: newId,
        title: processed.title,
        fileName: processed.fileName,
        fileSizeLabel: processed.fileSizeLabel,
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

      setDocuments((prev) => [...prev, newDoc]);
      setActiveDocId(newId);
      setCurrentPage(1);
      setIsUploading(false);

      // Call server-side Gemini analyze endpoint
      try {
        const res = await fetch('/api/folic/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: newDoc.title,
            pages: newDoc.pages,
            pdfBase64: newDoc.pdfBase64,
          }),
        });
        const data = (await res.json()) as {
          overview?: string;
          suggestedQuestions?: string[];
          error?: string;
        };

        if (!res.ok) {
          throw new Error(data.error || 'Could not analyze PDF with AI.');
        }

        setDocuments((prev) =>
          prev.map((d) =>
            d.id === newId
              ? {
                  ...d,
                  overview: data.overview,
                  suggestedQuestions: data.suggestedQuestions ?? [],
                  analysisStatus: 'ready',
                }
              : d
          )
        );
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Analysis failed.';
        setAssistantError(msg);
        setDocuments((prev) =>
          prev.map((d) =>
            d.id === newId ? { ...d, analysisStatus: 'error', analysisError: msg } : d
          )
        );
      }
    } catch (err) {
      setIsUploading(false);
      setUploadError(err instanceof Error ? err.message : 'Unable to read this PDF.');
    }
  };

  const handleSelectDocument = (id: string) => {
    setActiveDocId(id);
    setCurrentPage(1);
    setAssistantError(null);
    const targetDoc = documents.find((d) => d.id === id);
    if (targetDoc) {
      setSelectedLanguage(targetDoc.language);
    }
  };

  const handleRemoveDocument = (id: string) => {
    setDocuments((prev) => {
      const next = prev.filter((d) => d.id !== id);
      if (activeDocId === id) {
        setActiveDocId(next.length > 0 ? next[next.length - 1].id : null);
        setCurrentPage(1);
      }
      return next;
    });
  };

  const handleChangeLanguage = (lang: SupportedLanguage) => {
    setSelectedLanguage(lang);
    if (activeDocId) {
      setDocuments((prev) =>
        prev.map((d) => (d.id === activeDocId ? { ...d, language: lang } : d))
      );
    }
  };

  const handleSendMessage = async (question: string) => {
    if (!activeDoc) return;
    setAssistantError(null);

    const userMessage: WorkspaceMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    };

    const targetId = activeDoc.id;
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

    try {
      const res = await fetch('/api/folic/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: activeDoc.title,
          question,
          pages: activeDoc.pages,
          pdfBase64: activeDoc.pdfBase64,
          history: historySnapshot,
          language: selectedLanguage,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        citations?: Array<{ pageNumber: number; excerpt: string }>;
        followUpQuestions?: string[];
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate AI response.');
      }

      const assistantMessage: WorkspaceMessage = {
        id: `msg-a-${Date.now()}`,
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
    } catch (err) {
      setAssistantError(
        err instanceof Error ? err.message : 'Unable to reach FOLIC AI service.'
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleRunQuickAction = async (action: QuickActionKind) => {
    if (!activeDoc) return;
    setAssistantError(null);
    setActiveQuickLoading(action);
    const targetId = activeDoc.id;

    try {
      const res = await fetch('/api/folic/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          title: activeDoc.title,
          pages: activeDoc.pages,
          pdfBase64: activeDoc.pdfBase64,
          language: selectedLanguage,
        }),
      });
      const data = (await res.json()) as {
        action?: QuickActionKind;
        result?: unknown;
        error?: string;
      };

      if (!res.ok) {
        throw new Error(data.error || 'Could not complete quick action.');
      }

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === targetId
            ? {
                ...d,
                quickOutputs: {
                  ...d.quickOutputs,
                  [action]: {
                    action,
                    generatedAt: new Date().toISOString(),
                    data: data.result,
                  },
                },
              }
            : d
        )
      );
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

  return (
    <section
      id="workspace"
      aria-label="FOLIC AI Document Workspace"
      className="relative w-full bg-[#E8CEAA]/28 py-16 md:py-24 scroll-mt-20"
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
        {/* Section Intro */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.55, ease: FOLIC_MOTION.easeEditorial }}
          className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div className="space-y-2.5">
            <EditorialKicker index="05" label="Live Document Workspace" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl">
              Read, Query, and Study in One Place
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#242722]/75">
            Upload any PDF to inspect rendered pages, search extracted text, ask grounded
            questions with page citations, and generate study tools.
          </p>
        </motion.div>

        {/* Mobile Workspace Top Controls */}
        <div className="mb-3 flex items-center justify-between gap-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#064D3B] px-4 py-2 text-xs font-semibold text-[#F5F0E6] cursor-pointer"
          >
            <PanelLeft className="h-4 w-4" />
            <span>Documents ({documents.length})</span>
          </button>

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
        </div>

        {/* Interactive 3-Column Botanical Application Shell */}
        <div className="relative flex h-[740px] w-full overflow-hidden rounded-[26px] border border-[#07382E]/20 bg-[#F5F0E6] shadow-[0_30px_70px_-24px_rgba(7,56,46,0.34)]">
          {/* Desktop Left Forest-Green Sidebar */}
          <div className="hidden lg:block lg:w-[268px] lg:shrink-0 border-r border-[#B5C9A5]/15">
            <WorkspaceSidebar
              documents={documents}
              activeDocId={activeDocId}
              onSelectDocument={handleSelectDocument}
              onRemoveDocument={handleRemoveDocument}
              onNewDocument={() => hiddenFileInputRef.current?.click()}
              selectedLanguage={selectedLanguage}
              onChangeLanguage={handleChangeLanguage}
              userEmail="Session Workspace"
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
                  documents={documents}
                  activeDocId={activeDocId}
                  onSelectDocument={handleSelectDocument}
                  onRemoveDocument={handleRemoveDocument}
                  onNewDocument={() => hiddenFileInputRef.current?.click()}
                  selectedLanguage={selectedLanguage}
                  onChangeLanguage={handleChangeLanguage}
                  userEmail="Session Workspace"
                  onCloseMobile={() => setMobileSidebarOpen(false)}
                />
              </div>
            </div>
          )}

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
            />
          </div>
        </div>
      </div>
    </section>
  );
}
