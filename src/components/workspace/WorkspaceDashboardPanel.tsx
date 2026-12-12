import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FilePlus2,
  FileText,
  HelpCircle,
  Layers,
  Loader2,
  LogOut,
  MessageSquare,
  RotateCw,
  Search,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { FolicMark } from '../brand/FolicLogo';
import type {
  DashboardSection,
  DocumentHistoryEntry,
  SavedStudyArtifact,
  SupportedLanguage,
  UserProfile,
} from '../../types/folic';
import type { WorkspaceDocument } from '../../utils/pdfProcessor';

const LANGUAGES: SupportedLanguage[] = [
  'English',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Hindi',
];

interface WorkspaceDashboardPanelProps {
  section: Exclude<DashboardSection, 'workspace'>;
  profile: UserProfile | null;
  documents: WorkspaceDocument[];
  artifacts: SavedStudyArtifact[];
  history: DocumentHistoryEntry[];
  isLoadingData: boolean;
  onSelectSection: (section: DashboardSection) => void;
  onOpenDocument: (documentId: string, targetPage?: number) => void;
  onDeleteDocument: (documentId: string) => Promise<void>;
  onDeleteArtifact: (artifactId: string) => Promise<void>;
  onNewDocument: () => void;
  onUpdateProfile: (input: {
    fullName: string;
    avatarUrl: string | null;
    preferredLanguage: SupportedLanguage;
  }) => Promise<void>;
  onUpdatePassword: (newPassword: string) => Promise<void>;
  onSignOut: () => Promise<void>;
}

interface SummarizePayload {
  overview?: string;
  sections?: Array<{ heading: string; summary: string; pageReference: number }>;
}

interface FlashcardsPayload {
  cards?: Array<{ front: string; back: string; topic: string; pageReference: number }>;
}

interface QuizPayload {
  questions?: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    pageReference: number;
  }>;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatHistoryLabel(eventType: DocumentHistoryEntry['eventType']): string {
  switch (eventType) {
    case 'uploaded':
      return 'Uploaded';
    case 'opened':
      return 'Opened';
    case 'chatted':
      return 'AI Chat';
    case 'summarized':
      return 'Summary';
    case 'flashcards_created':
      return 'Flashcards';
    case 'quiz_created':
      return 'Quiz';
    default:
      return 'Study Action';
  }
}

export function WorkspaceDashboardPanel({
  section,
  profile,
  documents,
  artifacts,
  history,
  isLoadingData,
  onSelectSection,
  onOpenDocument,
  onDeleteDocument,
  onDeleteArtifact,
  onNewDocument,
  onUpdateProfile,
  onUpdatePassword,
  onSignOut,
}: WorkspaceDashboardPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [deletingDocId, setDeletingDocId] = useState<string | null>(null);
  const [deletingArtifactId, setDeletingArtifactId] = useState<string | null>(null);

  // Flashcards interactive state inside dashboard
  const [cardPositions, setCardPositions] = useState<Record<string, number>>({});
  const [cardFlipped, setCardFlipped] = useState<Record<string, boolean>>({});

  // Quizzes interactive state inside dashboard
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Settings state
  const [fullNameInput, setFullNameInput] = useState(profile?.fullName ?? '');
  const [avatarUrlInput, setAvatarUrlInput] = useState(profile?.avatarUrl ?? '');
  const [languageInput, setLanguageInput] = useState<SupportedLanguage>(
    profile?.preferredLanguage ?? 'English'
  );

  useEffect(() => {
    setFullNameInput(profile?.fullName ?? '');
    setAvatarUrlInput(profile?.avatarUrl ?? '');
    setLanguageInput(profile?.preferredLanguage ?? 'English');
  }, [profile?.fullName, profile?.avatarUrl, profile?.preferredLanguage]);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatus, setProfileStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const summaries = useMemo(
    () => artifacts.filter((a) => a.artifactType === 'summarize'),
    [artifacts]
  );
  const flashcardDecks = useMemo(
    () => artifacts.filter((a) => a.artifactType === 'flashcards'),
    [artifacts]
  );
  const quizzes = useMemo(
    () => artifacts.filter((a) => a.artifactType === 'quiz'),
    [artifacts]
  );
  const docsWithChats = useMemo(
    () => documents.filter((d) => d.messages.length > 0),
    [documents]
  );
  const totalMessagesCount = useMemo(
    () => documents.reduce((acc, doc) => acc + doc.messages.length, 0),
    [documents]
  );

  const query = searchQuery.trim().toLowerCase();

  const filteredDocuments = useMemo(() => {
    if (!query) return documents;
    return documents.filter(
      (d) =>
        d.title.toLowerCase().includes(query) ||
        d.fileName.toLowerCase().includes(query) ||
        (d.overview ?? '').toLowerCase().includes(query)
    );
  }, [documents, query]);

  const filteredHistory = useMemo(() => {
    if (!query) return history;
    return history.filter(
      (h) =>
        h.documentTitle.toLowerCase().includes(query) ||
        (h.detail ?? '').toLowerCase().includes(query) ||
        formatHistoryLabel(h.eventType).toLowerCase().includes(query)
    );
  }, [history, query]);

  const filteredChats = useMemo(() => {
    if (!query) return docsWithChats;
    return docsWithChats.filter(
      (doc) =>
        doc.title.toLowerCase().includes(query) ||
        doc.messages.some((m) => m.content.toLowerCase().includes(query))
    );
  }, [docsWithChats, query]);

  const sectionMeta: Record<
    Exclude<DashboardSection, 'workspace'>,
    { title: string; subtitle: string; showSearch?: boolean }
  > = {
    overview: {
      title: `Welcome back, ${profile?.fullName || 'Reader'}`,
      subtitle:
        'Your private FOLIC library, recent study decks, and saved AI insights synced to Supabase.',
    },
    documents: {
      title: 'My Documents',
      subtitle: 'PDF documents stored privately in your folic-documents bucket.',
      showSearch: true,
    },
    history: {
      title: 'Document History',
      subtitle: 'Chronological record of uploads, reading sessions, and AI study runs.',
      showSearch: true,
    },
    chats: {
      title: 'AI Chat History',
      subtitle: 'Grounded conversations and page citations saved per PDF.',
      showSearch: true,
    },
    summaries: {
      title: 'Saved Summaries',
      subtitle: 'Structured executive briefs and section summaries with page references.',
      showSearch: true,
    },
    flashcards: {
      title: 'Flashcard Decks',
      subtitle: 'Interactive active-recall decks generated from your uploaded documents.',
      showSearch: true,
    },
    quizzes: {
      title: 'Saved Quizzes',
      subtitle: 'Comprehension checks grounded directly in your document pages.',
      showSearch: true,
    },
    settings: {
      title: 'Account Settings',
      subtitle: 'Manage your FOLIC profile, AI language preference, and account security.',
    },
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileStatus(null);
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        fullName: fullNameInput,
        avatarUrl: avatarUrlInput.trim() || null,
        preferredLanguage: languageInput,
      });
      setProfileStatus({ type: 'success', message: 'Profile settings saved.' });
    } catch (err) {
      setProfileStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to save profile.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);
    if (newPasswordInput.length < 6) {
      setPasswordStatus({
        type: 'error',
        message: 'New password must be at least 6 characters long.',
      });
      return;
    }
    if (newPasswordInput !== confirmPasswordInput) {
      setPasswordStatus({ type: 'error', message: 'Passwords do not match.' });
      return;
    }
    setSavingPassword(true);
    try {
      await onUpdatePassword(newPasswordInput);
      setNewPasswordInput('');
      setConfirmPasswordInput('');
      setPasswordStatus({ type: 'success', message: 'Password updated successfully.' });
    } catch (err) {
      setPasswordStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Could not update password.',
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const meta = sectionMeta[section];

  return (
    <div className="flex h-full flex-col bg-[#F5F0E6] text-[#242722]">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#242722]/12 bg-[#FAF7F1] px-6 py-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#064D3B]/15 bg-[#F5F0E6]">
            <FolicMark variant="dark" size="xs" hoverEffect={false} />
          </div>
          <div className="min-w-0">
            <h3 className="truncate font-display text-xl font-semibold text-[#242722]">
              {meta.title}
            </h3>
            <p className="mt-0.5 text-xs text-[#242722]/68">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {meta.showSearch && (
            <div className="relative w-56 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#242722]/45" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter saved records..."
                className="h-9 w-full rounded-lg border border-[#242722]/15 bg-[#F5F0E6] pl-8 pr-3 text-xs text-[#242722] placeholder:text-[#242722]/45 focus:border-[#064D3B] focus:outline-none"
              />
            </div>
          )}

          <button
            type="button"
            onClick={onNewDocument}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#064D3B] px-4 text-xs font-semibold text-[#F5F0E6] hover:bg-[#07382E] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            <span>Upload PDF</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {isLoadingData ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-2xl border border-[#242722]/10 bg-[#FAF7F1]"
                />
              ))}
            </div>
            <div className="h-56 animate-pulse rounded-2xl border border-[#242722]/10 bg-[#FAF7F1]" />
          </div>
        ) : section === 'overview' ? (
          <div className="space-y-6">
            {/* User Account Banner */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#064D3B]/15 bg-[#FAF7F1] p-5">
              <div className="flex items-center gap-3.5">
                {profile?.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.fullName}
                    className="h-12 w-12 rounded-full object-cover border border-[#064D3B]/20"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#064D3B] text-[#E8CEAA]">
                    <User className="h-5 w-5" />
                  </div>
                )}
                <div>
                  <p className="font-display text-lg font-semibold text-[#242722]">
                    {profile?.fullName || 'FOLIC Reader'}
                  </p>
                  <p className="text-xs text-[#242722]/68">
                    {profile?.email} · Preferred AI Language: {profile?.preferredLanguage || 'English'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectSection('settings')}
                className="rounded-full border border-[#242722]/18 px-4 py-2 text-xs font-semibold text-[#242722] hover:border-[#064D3B] hover:text-[#064D3B] cursor-pointer"
              >
                Edit Profile
              </button>
            </div>

            {/* Real Metric Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {(
                [
                  {
                    label: 'Saved PDFs',
                    value: documents.length,
                    target: 'documents' as DashboardSection,
                    icon: FileText,
                  },
                  {
                    label: 'Chat Messages',
                    value: totalMessagesCount,
                    target: 'chats' as DashboardSection,
                    icon: MessageSquare,
                  },
                  {
                    label: 'Saved Summaries',
                    value: summaries.length,
                    target: 'summaries' as DashboardSection,
                    icon: BookOpen,
                  },
                  {
                    label: 'Flashcard Decks & Quizzes',
                    value: flashcardDecks.length + quizzes.length,
                    target: 'flashcards' as DashboardSection,
                    icon: Layers,
                  },
                ] as const
              ).map((stat) => {
                const Icon = stat.icon;
                return (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={() => onSelectSection(stat.target)}
                    className="flex flex-col justify-between rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-4 text-left transition-colors hover:border-[#064D3B]/45 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[#064D3B]">
                      <span className="text-xs font-medium text-[#242722]/70">{stat.label}</span>
                      <Icon className="h-4 w-4" />
                    </div>
                    <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#242722]">
                      {stat.value}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Two-column Quick Resume + Recent Activity */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-base font-semibold text-[#242722]">
                    Recent Documents
                  </h4>
                  <button
                    type="button"
                    onClick={() => onSelectSection('documents')}
                    className="text-xs font-semibold text-[#064D3B] hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>

                {documents.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#064D3B]/25 bg-[#F5F0E6]/65 p-5 text-center space-y-3">
                    <p className="text-xs text-[#242722]/75">
                      No saved documents yet. Upload your first PDF to store it privately and unlock
                      summaries, flashcards, and quizzes.
                    </p>
                    <button
                      type="button"
                      onClick={onNewDocument}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#E8CEAA] px-4 py-2 text-xs font-semibold text-[#242722] hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
                    >
                      <FilePlus2 className="h-3.5 w-3.5" />
                      <span>Upload First PDF</span>
                    </button>
                  </div>
                ) : (
                  <ul className="divide-y divide-[#242722]/10">
                    {documents.slice(0, 5).map((doc) => (
                      <li key={doc.id} className="flex items-center justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#242722]">
                            {doc.title}
                          </p>
                          <p className="text-[11px] text-[#242722]/60 tabular-nums">
                            {doc.pageCount} pages · {doc.fileSizeLabel} · {doc.messages.length} chats
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenDocument(doc.id)}
                          className="inline-flex items-center gap-1 rounded-full bg-[#064D3B] px-3 py-1.5 text-[11px] font-semibold text-[#F5F0E6] hover:bg-[#07382E] shrink-0 cursor-pointer"
                        >
                          <span>Open</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-display text-base font-semibold text-[#242722]">
                    Recent Activity
                  </h4>
                  <button
                    type="button"
                    onClick={() => onSelectSection('history')}
                    className="text-xs font-semibold text-[#064D3B] hover:underline cursor-pointer"
                  >
                    Full history
                  </button>
                </div>

                {history.length === 0 ? (
                  <p className="rounded-xl border border-[#242722]/10 bg-[#F5F0E6]/65 p-5 text-center text-xs text-[#242722]/70">
                    Your document uploads, chats, summaries, and quiz runs will appear here.
                  </p>
                ) : (
                  <ul className="divide-y divide-[#242722]/10">
                    {history.slice(0, 6).map((item) => (
                      <li key={item.id} className="flex items-start justify-between gap-3 py-2.5">
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#242722]">
                            {item.documentTitle}
                          </p>
                          <p className="truncate text-[11px] text-[#242722]/65">
                            {formatHistoryLabel(item.eventType)}
                            {item.detail ? ` — ${item.detail}` : ''}
                          </p>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] tabular-nums text-[#242722]/55">
                          {formatDateTime(item.createdAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ) : section === 'documents' ? (
          filteredDocuments.length === 0 ? (
            <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
              <FileText className="h-9 w-9 text-[#064D3B]/65" />
              <h4 className="mt-3 font-display text-lg font-semibold text-[#242722]">
                {query ? 'No matching documents' : 'Your document library is empty'}
              </h4>
              <p className="mt-1 max-w-sm text-xs text-[#242722]/70">
                {query
                  ? 'Try another search term or clear the filter.'
                  : 'Upload a PDF to store it in your private folic-documents archive.'}
              </p>
              {!query && (
                <button
                  type="button"
                  onClick={onNewDocument}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#E8CEAA] px-5 py-2.5 text-xs font-semibold text-[#242722] hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
                >
                  <FilePlus2 className="h-4 w-4" />
                  <span>Upload PDF Document</span>
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#242722]/12 bg-[#FAF7F1]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#242722]/10 bg-[#E8CEAA]/35 text-[11px] font-semibold uppercase tracking-wider text-[#242722]/70">
                  <tr>
                    <th className="px-4 py-3">Document</th>
                    <th className="px-4 py-3 hidden sm:table-cell">Pages</th>
                    <th className="px-4 py-3 hidden md:table-cell">Size</th>
                    <th className="px-4 py-3 hidden lg:table-cell">Language</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#242722]/10">
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id} className="hover:bg-[#F5F0E6]/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[#242722]">{doc.title}</p>
                        <p className="text-[11px] text-[#242722]/60">{doc.fileName}</p>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell font-mono tabular-nums">
                        {doc.pageCount}
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell font-mono tabular-nums">
                        {doc.fileSizeLabel}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">{doc.language}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDocument(doc.id)}
                            className="rounded-full bg-[#064D3B] px-3.5 py-1.5 text-[11px] font-semibold text-[#F5F0E6] hover:bg-[#07382E] cursor-pointer"
                          >
                            Open Reader
                          </button>
                          <button
                            type="button"
                            disabled={deletingDocId === doc.id}
                            onClick={async () => {
                              setDeletingDocId(doc.id);
                              try {
                                await onDeleteDocument(doc.id);
                              } finally {
                                setDeletingDocId(null);
                              }
                            }}
                            aria-label={`Delete ${doc.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#242722]/12 text-[#985A40] hover:bg-[#985A40]/12 disabled:opacity-45 cursor-pointer"
                          >
                            {deletingDocId === doc.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : section === 'history' ? (
          filteredHistory.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
              <Clock className="h-8 w-8 text-[#064D3B]/65" />
              <p className="mt-3 font-display text-lg font-semibold">No document history yet</p>
              <p className="mt-1 text-xs text-[#242722]/70">
                Activity entries appear automatically as you upload, open, and study PDFs.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredHistory.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#242722]/12 bg-[#FAF7F1] px-4 py-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#8CA98A]/35 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#064D3B]">
                        {formatHistoryLabel(entry.eventType)}
                      </span>
                      <span className="truncate text-xs font-semibold text-[#242722]">
                        {entry.documentTitle}
                      </span>
                    </div>
                    {entry.detail && (
                      <p className="truncate text-[11px] text-[#242722]/68">{entry.detail}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] tabular-nums text-[#242722]/58">
                      {formatDateTime(entry.createdAt)}
                    </span>
                    {entry.documentId && (
                      <button
                        type="button"
                        onClick={() => onOpenDocument(entry.documentId!)}
                        className="rounded-full border border-[#064D3B]/30 px-3 py-1 text-[11px] font-semibold text-[#064D3B] hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
                      >
                        Open
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : section === 'chats' ? (
          filteredChats.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
              <MessageSquare className="h-8 w-8 text-[#064D3B]/65" />
              <p className="mt-3 font-display text-lg font-semibold">No saved AI chat threads yet</p>
              <p className="mt-1 max-w-sm text-xs text-[#242722]/70">
                Ask questions about any uploaded PDF inside the Workspace to save conversations and
                page citations here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredChats.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242722]/10 pb-3">
                    <div>
                      <h4 className="font-display text-base font-semibold text-[#242722]">
                        {doc.title}
                      </h4>
                      <p className="font-mono text-[11px] tabular-nums text-[#242722]/60">
                        {doc.messages.length} saved messages
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenDocument(doc.id)}
                      className="rounded-full bg-[#064D3B] px-3.5 py-1.5 text-xs font-semibold text-[#F5F0E6] hover:bg-[#07382E] cursor-pointer"
                    >
                      Resume Chat
                    </button>
                  </div>

                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {doc.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-[#064D3B]/10 font-medium text-[#242722]'
                            : 'bg-[#F5F0E6] text-[#242722]/85'
                        }`}
                      >
                        <span className="mr-2 font-mono text-[10px] uppercase text-[#985A40]">
                          {msg.role === 'user' ? 'You' : 'FOLIC'}:
                        </span>
                        <span>{msg.content}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : section === 'summaries' ? (
          (() => {
            const list = query
              ? summaries.filter(
                  (s) =>
                    s.documentTitle.toLowerCase().includes(query) ||
                    s.title.toLowerCase().includes(query)
                )
              : summaries;

            if (list.length === 0) {
              return (
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
                  <BookOpen className="h-8 w-8 text-[#064D3B]/65" />
                  <p className="mt-3 font-display text-lg font-semibold">No saved summaries yet</p>
                  <p className="mt-1 max-w-sm text-xs text-[#242722]/70">
                    Open any PDF in the Workspace and click <span className="font-semibold">Summarize</span> to persist structured section briefs here.
                  </p>
                </div>
              );
            }

            return (
              <div className="space-y-4">
                {list.map((item) => {
                  const payload = item.payload as SummarizePayload;
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242722]/10 pb-3">
                        <div>
                          <h4 className="font-display text-base font-semibold text-[#242722]">
                            {item.documentTitle}
                          </h4>
                          <p className="font-mono text-[11px] tabular-nums text-[#242722]/60">
                            Updated {formatDateTime(item.updatedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDocument(item.documentId)}
                            className="rounded-full bg-[#064D3B] px-3.5 py-1.5 text-xs font-semibold text-[#F5F0E6] hover:bg-[#07382E] cursor-pointer"
                          >
                            Open Document
                          </button>
                          <button
                            type="button"
                            disabled={deletingArtifactId === item.id}
                            onClick={async () => {
                              setDeletingArtifactId(item.id);
                              try {
                                await onDeleteArtifact(item.id);
                              } finally {
                                setDeletingArtifactId(null);
                              }
                            }}
                            aria-label="Delete saved summary"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#242722]/12 text-[#985A40] hover:bg-[#985A40]/12 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {payload.overview && (
                        <p className="text-xs leading-relaxed text-[#242722]/88">
                          {payload.overview}
                        </p>
                      )}

                      {Array.isArray(payload.sections) && payload.sections.length > 0 && (
                        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                          {payload.sections.map((sec, idx) => (
                            <div
                              key={idx}
                              className="rounded-xl border border-[#064D3B]/15 bg-[#F5F0E6] p-3 space-y-1"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-[#064D3B]">
                                  {sec.heading}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => onOpenDocument(item.documentId, sec.pageReference)}
                                  className="rounded bg-[#E8CEAA] px-2 py-0.5 font-mono text-[10px] font-medium text-[#242722] cursor-pointer"
                                >
                                  p. {sec.pageReference}
                                </button>
                              </div>
                              <p className="text-xs leading-relaxed text-[#242722]/80">
                                {sec.summary}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()
        ) : section === 'flashcards' ? (
          (() => {
            const list = query
              ? flashcardDecks.filter((f) => f.documentTitle.toLowerCase().includes(query))
              : flashcardDecks;

            if (list.length === 0) {
              return (
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
                  <Layers className="h-8 w-8 text-[#064D3B]/65" />
                  <p className="mt-3 font-display text-lg font-semibold">No saved flashcard decks yet</p>
                  <p className="mt-1 max-w-sm text-xs text-[#242722]/70">
                    Open a PDF in the Workspace and run <span className="font-semibold">Create Flashcards</span> to study decks here anytime.
                  </p>
                </div>
              );
            }

            return (
              <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                {list.map((deck) => {
                  const payload = deck.payload as FlashcardsPayload;
                  const cards = payload.cards ?? [];
                  const idx = Math.min(cardPositions[deck.id] ?? 0, Math.max(0, cards.length - 1));
                  const flipped = Boolean(cardFlipped[deck.id]);
                  const activeCard = cards[idx];

                  return (
                    <div
                      key={deck.id}
                      className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h4 className="font-display text-base font-semibold text-[#242722]">
                            {deck.documentTitle}
                          </h4>
                          <p className="font-mono text-[11px] tabular-nums text-[#242722]/60">
                            {cards.length} cards · Updated {formatDateTime(deck.updatedAt)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            setDeletingArtifactId(deck.id);
                            try {
                              await onDeleteArtifact(deck.id);
                            } finally {
                              setDeletingArtifactId(null);
                            }
                          }}
                          aria-label="Delete flashcard deck"
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#242722]/12 text-[#985A40] hover:bg-[#985A40]/12 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {activeCard && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              setCardFlipped((prev) => ({ ...prev, [deck.id]: !flipped }))
                            }
                            className="w-full rounded-xl border border-[#064D3B]/20 bg-[#F5F0E6] p-4 text-left transition-colors hover:border-[#064D3B] cursor-pointer"
                          >
                            <div className="flex items-center justify-between text-[11px] font-medium text-[#985A40]">
                              <span>
                                {flipped ? 'ANSWER' : 'PROMPT'} · {activeCard.topic}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#064D3B]">
                                <RotateCw className="h-3 w-3" />
                                Flip
                              </span>
                            </div>
                            <p className="mt-2 font-display text-sm font-medium leading-relaxed text-[#242722]">
                              {flipped ? activeCard.back : activeCard.front}
                            </p>
                          </button>

                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => {
                                  setCardFlipped((p) => ({ ...p, [deck.id]: false }));
                                  setCardPositions((p) => ({ ...p, [deck.id]: Math.max(0, idx - 1) }));
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#242722]/15 px-2.5 py-1 text-xs disabled:opacity-40 cursor-pointer"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                <span>Prev</span>
                              </button>
                              <span className="font-mono text-[11px] tabular-nums text-[#242722]/70">
                                {idx + 1} / {cards.length}
                              </span>
                              <button
                                type="button"
                                disabled={idx >= cards.length - 1}
                                onClick={() => {
                                  setCardFlipped((p) => ({ ...p, [deck.id]: false }));
                                  setCardPositions((p) => ({
                                    ...p,
                                    [deck.id]: Math.min(cards.length - 1, idx + 1),
                                  }));
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-[#242722]/15 px-2.5 py-1 text-xs disabled:opacity-40 cursor-pointer"
                              >
                                <span>Next</span>
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onOpenDocument(deck.documentId, activeCard.pageReference)}
                              className="rounded-full bg-[#064D3B] px-3 py-1 text-[11px] font-semibold text-[#F5F0E6] cursor-pointer"
                            >
                              Open Page {activeCard.pageReference}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()
        ) : section === 'quizzes' ? (
          (() => {
            const list = query
              ? quizzes.filter((q) => q.documentTitle.toLowerCase().includes(query))
              : quizzes;

            if (list.length === 0) {
              return (
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
                  <HelpCircle className="h-8 w-8 text-[#064D3B]/65" />
                  <p className="mt-3 font-display text-lg font-semibold">No saved quizzes yet</p>
                  <p className="mt-1 max-w-sm text-xs text-[#242722]/70">
                    Open a PDF in the Workspace and click <span className="font-semibold">Generate Quiz</span> to test comprehension and save quizzes here.
                  </p>
                </div>
              );
            }

            return (
              <div className="space-y-5">
                {list.map((quiz) => {
                  const payload = quiz.payload as QuizPayload;
                  const questions = payload.questions ?? [];
                  return (
                    <div
                      key={quiz.id}
                      className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#242722]/10 pb-3">
                        <div>
                          <h4 className="font-display text-base font-semibold text-[#242722]">
                            {quiz.documentTitle}
                          </h4>
                          <p className="font-mono text-[11px] tabular-nums text-[#242722]/60">
                            {questions.length} questions · Updated {formatDateTime(quiz.updatedAt)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onOpenDocument(quiz.documentId)}
                            className="rounded-full bg-[#064D3B] px-3.5 py-1.5 text-xs font-semibold text-[#F5F0E6] cursor-pointer"
                          >
                            Open Document
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              setDeletingArtifactId(quiz.id);
                              try {
                                await onDeleteArtifact(quiz.id);
                              } finally {
                                setDeletingArtifactId(null);
                              }
                            }}
                            aria-label="Delete quiz"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#242722]/12 text-[#985A40] hover:bg-[#985A40]/12 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                        {questions.map((q, qIdx) => {
                          const key = `${quiz.id}-${qIdx}`;
                          const picked = quizAnswers[key];
                          const answered = picked !== undefined;
                          return (
                            <div
                              key={key}
                              className="rounded-xl border border-[#064D3B]/15 bg-[#F5F0E6] p-3.5 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <p className="text-xs font-semibold text-[#242722]">
                                  {qIdx + 1}. {q.question}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => onOpenDocument(quiz.documentId, q.pageReference)}
                                  className="shrink-0 rounded bg-[#E8CEAA] px-2 py-0.5 font-mono text-[10px] text-[#242722] cursor-pointer"
                                >
                                  p. {q.pageReference}
                                </button>
                              </div>
                              <div className="space-y-1.5">
                                {q.options.map((opt, oIdx) => {
                                  const isPicked = picked === oIdx;
                                  const isRight = q.correctIndex === oIdx;
                                  let style =
                                    'border-[#242722]/12 bg-[#FAF7F1] text-[#242722] hover:border-[#064D3B]';
                                  if (answered) {
                                    if (isRight) {
                                      style = 'border-[#064D3B] bg-[#064D3B] text-[#F5F0E6]';
                                    } else if (isPicked) {
                                      style = 'border-[#985A40] bg-[#985A40]/15 text-[#985A40]';
                                    }
                                  }
                                  return (
                                    <button
                                      key={oIdx}
                                      type="button"
                                      onClick={() =>
                                        setQuizAnswers((prev) => ({ ...prev, [key]: oIdx }))
                                      }
                                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${style}`}
                                    >
                                      <span>{opt}</span>
                                      {answered && isRight && <Check className="h-3.5 w-3.5 shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                              {answered && (
                                <p className="text-[11px] leading-relaxed text-[#064D3B]">
                                  {q.explanation}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()
        ) : (
          /* Account Settings */
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-4"
            >
              <h4 className="font-display text-base font-semibold text-[#242722]">
                Profile &amp; Preferences
              </h4>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-fullname"
                  className="block text-xs font-medium text-[#242722]/80"
                >
                  Full Name
                </label>
                <input
                  id="settings-fullname"
                  type="text"
                  value={fullNameInput}
                  onChange={(e) => setFullNameInput(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#242722]/18 bg-[#F5F0E6] px-3 text-xs text-[#242722] focus:border-[#064D3B] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-email"
                  className="block text-xs font-medium text-[#242722]/80"
                >
                  Email Address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  disabled
                  value={profile?.email ?? ''}
                  className="h-10 w-full rounded-lg border border-[#242722]/12 bg-[#E8CEAA]/25 px-3 text-xs text-[#242722]/65"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-avatar"
                  className="block text-xs font-medium text-[#242722]/80"
                >
                  Avatar URL (Optional, https://)
                </label>
                <input
                  id="settings-avatar"
                  type="url"
                  value={avatarUrlInput}
                  onChange={(e) => setAvatarUrlInput(e.target.value)}
                  placeholder="https://example.com/avatar.jpg"
                  className="h-10 w-full rounded-lg border border-[#242722]/18 bg-[#F5F0E6] px-3 text-xs text-[#242722] focus:border-[#064D3B] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="settings-language"
                  className="block text-xs font-medium text-[#242722]/80"
                >
                  Default AI Response Language
                </label>
                <select
                  id="settings-language"
                  value={languageInput}
                  onChange={(e) => setLanguageInput(e.target.value as SupportedLanguage)}
                  className="h-10 w-full rounded-lg border border-[#242722]/18 bg-[#F5F0E6] px-3 text-xs text-[#242722] focus:border-[#064D3B] focus:outline-none cursor-pointer"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              {profileStatus && (
                <div
                  role={profileStatus.type === 'error' ? 'alert' : 'status'}
                  className={`flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
                    profileStatus.type === 'error'
                      ? 'bg-[#985A40]/12 text-[#985A40]'
                      : 'bg-[#8CA98A]/25 text-[#064D3B]'
                  }`}
                >
                  {profileStatus.type === 'error' ? (
                    <AlertCircle className="h-4 w-4 shrink-0" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                  )}
                  <span>{profileStatus.message}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#064D3B] px-5 text-xs font-semibold text-[#F5F0E6] hover:bg-[#07382E] disabled:opacity-50 cursor-pointer"
              >
                {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>{savingProfile ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </form>

            <div className="space-y-6">
              <form
                onSubmit={handleChangePassword}
                className="rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-5 space-y-4"
              >
                <h4 className="font-display text-base font-semibold text-[#242722]">
                  Security &amp; Password
                </h4>

                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-new-pw"
                    className="block text-xs font-medium text-[#242722]/80"
                  >
                    New Password
                  </label>
                  <input
                    id="settings-new-pw"
                    type="password"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    placeholder="At least 6 characters"
                    className="h-10 w-full rounded-lg border border-[#242722]/18 bg-[#F5F0E6] px-3 text-xs text-[#242722] focus:border-[#064D3B] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="settings-confirm-pw"
                    className="block text-xs font-medium text-[#242722]/80"
                  >
                    Confirm New Password
                  </label>
                  <input
                    id="settings-confirm-pw"
                    type="password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter new password"
                    className="h-10 w-full rounded-lg border border-[#242722]/18 bg-[#F5F0E6] px-3 text-xs text-[#242722] focus:border-[#064D3B] focus:outline-none"
                  />
                </div>

                {passwordStatus && (
                  <div
                    role={passwordStatus.type === 'error' ? 'alert' : 'status'}
                    className={`flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
                      passwordStatus.type === 'error'
                        ? 'bg-[#985A40]/12 text-[#985A40]'
                        : 'bg-[#8CA98A]/25 text-[#064D3B]'
                    }`}
                  >
                    {passwordStatus.type === 'error' ? (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    ) : (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    )}
                    <span>{passwordStatus.message}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#E8CEAA] px-5 text-xs font-semibold text-[#242722] hover:bg-[#064D3B] hover:text-[#F5F0E6] disabled:opacity-50 cursor-pointer"
                >
                  {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>{savingPassword ? 'Updating...' : 'Update Password'}</span>
                </button>
              </form>

              <div className="rounded-2xl border border-[#064D3B]/18 bg-[#FAF7F1] p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#064D3B]">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Private Storage &amp; Session</span>
                </div>
                <p className="text-xs leading-relaxed text-[#242722]/75">
                  Your PDFs are stored privately under your account folder in the{' '}
                  <code className="font-mono text-[11px] text-[#064D3B]">folic-documents</code>{' '}
                  bucket with Row Level Security enforcing strict owner-only access.
                </p>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-[#985A40]/40 px-4 text-xs font-semibold text-[#985A40] hover:bg-[#985A40]/10 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out of FOLIC</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
