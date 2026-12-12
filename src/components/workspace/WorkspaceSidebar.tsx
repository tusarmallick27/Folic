import React from 'react';
import {
  BookOpen,
  Clock,
  FilePlus2,
  FileText,
  HelpCircle,
  Layers,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  PanelLeftOpen,
  Settings,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import type { DashboardSection, UserProfile } from '../../types/folic';
import type { WorkspaceDocument } from '../../utils/pdfProcessor';

interface WorkspaceSidebarProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  documents: WorkspaceDocument[];
  activeDocId: string | null;
  onSelectDocument: (id: string) => void;
  onRemoveDocument: (id: string) => void;
  onNewDocument: () => void;
  profile: UserProfile | null;
  onSignOut: () => void;
  counts: {
    documents: number;
    chats: number;
    summaries: number;
    flashcards: number;
    quizzes: number;
    history: number;
  };
  onNavigateHome?: () => void;
  onCloseMobile?: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  countKey?: keyof WorkspaceSidebarProps['counts'];
}> = [
  { id: 'workspace', label: 'AI Workspace', icon: PanelLeftOpen },
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'documents', label: 'My Documents', icon: FileText, countKey: 'documents' },
  { id: 'history', label: 'Doc History', icon: Clock, countKey: 'history' },
  { id: 'chats', label: 'Chat History', icon: MessageSquare, countKey: 'chats' },
  { id: 'summaries', label: 'Saved Summaries', icon: BookOpen, countKey: 'summaries' },
  { id: 'flashcards', label: 'Flashcards', icon: Layers, countKey: 'flashcards' },
  { id: 'quizzes', label: 'Quizzes', icon: HelpCircle, countKey: 'quizzes' },
  { id: 'settings', label: 'Account Settings', icon: Settings },
];

export function WorkspaceSidebar({
  activeSection,
  onSelectSection,
  documents,
  activeDocId,
  onSelectDocument,
  onRemoveDocument,
  onNewDocument,
  profile,
  onSignOut,
  counts,
  onNavigateHome,
  onCloseMobile,
}: WorkspaceSidebarProps) {
  const displayName = profile?.fullName || 'FOLIC Reader';
  const displayEmail = profile?.email || '';

  return (
    <aside className="flex h-full w-full flex-col justify-between bg-[#064D3B] text-[#F5F0E6] select-none">
      {/* Top Brand + New Document */}
      <div className="space-y-3.5 border-b border-[#B5C9A5]/15 p-4">
        <div className="flex items-center justify-between gap-2">
          <a
            href="/"
            onClick={(e) => {
              if (onNavigateHome) {
                e.preventDefault();
                onNavigateHome();
                onCloseMobile?.();
              }
            }}
            aria-label="FOLIC — Return to homepage"
            className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
          >
            <FolicLogo variant="light" size="sm" animated={false} />
          </a>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close workspace sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#F5F0E6]/75 hover:bg-[#07382E] hover:text-[#F5F0E6] lg:hidden cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            onNewDocument();
            onCloseMobile?.();
          }}
          className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-[#E8CEAA] px-4 py-2 text-xs font-semibold text-[#242722] shadow-[0_8px_20px_-8px_rgba(4,24,18,0.45)] transition-all duration-150 hover:bg-[#F5F0E6] active:translate-y-[1px] cursor-pointer"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Document</span>
        </button>
      </div>

      {/* Scrollable Navigation + Document List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        <nav aria-label="Dashboard navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const badgeCount = item.countKey ? counts[item.countKey] : undefined;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectSection(item.id);
                  onCloseMobile?.();
                }}
                className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#07382E] text-[#E8CEAA] border border-[#E8CEAA]/25'
                    : 'text-[#F5F0E6]/80 hover:bg-[#07382E]/55 hover:text-[#F5F0E6]'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof badgeCount === 'number' && badgeCount > 0 && (
                  <span className="font-mono text-[10px] tabular-nums text-[#B5C9A5]/85">
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Document Switcher */}
        <div className="border-t border-[#B5C9A5]/15 pt-3 space-y-1.5">
          <p className="px-2 text-[10px] font-semibold tracking-[0.14em] text-[#B5C9A5]/80">
            RECENT PDFS ({documents.length})
          </p>
          {documents.length === 0 ? (
            <p className="px-2 text-[11px] leading-relaxed text-[#F5F0E6]/68">
              Upload a PDF to start building your private archive.
            </p>
          ) : (
            <ul className="space-y-1">
              {documents.slice(0, 6).map((doc) => {
                const isActive = doc.id === activeDocId && activeSection === 'workspace';
                return (
                  <li key={doc.id} className="group flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDocument(doc.id);
                        onSelectSection('workspace');
                        onCloseMobile?.();
                      }}
                      className={`flex min-w-0 flex-1 flex-col rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#07382E] text-[#F5F0E6] border border-[#E8CEAA]/30'
                          : 'text-[#F5F0E6]/80 hover:bg-[#07382E]/60'
                      }`}
                    >
                      <span className="truncate text-[11px] font-semibold">{doc.title}</span>
                      <span className="mt-0.5 text-[10px] text-[#B5C9A5]/75 tabular-nums">
                        {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} · {doc.fileSizeLabel}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveDocument(doc.id)}
                      aria-label={`Remove ${doc.title}`}
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[#F5F0E6]/45 opacity-80 transition-colors hover:bg-[#07382E] hover:text-[#E8CEAA] group-hover:opacity-100 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Authenticated User Profile */}
      <div className="border-t border-[#B5C9A5]/15 bg-[#07382E]/75 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectSection('settings');
              onCloseMobile?.();
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 text-left rounded-lg p-1 hover:bg-[#064D3B]/60 transition-colors cursor-pointer"
          >
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={displayName}
                className="h-8 w-8 shrink-0 rounded-full object-cover border border-[#E8CEAA]/35"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8CEAA] text-[#242722]">
                <User className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#F5F0E6]">{displayName}</p>
              <p className="truncate text-[10px] text-[#B5C9A5]/80">{displayEmail}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            title="Sign out"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#F5F0E6]/70 hover:bg-[#064D3B] hover:text-[#E8CEAA] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}
