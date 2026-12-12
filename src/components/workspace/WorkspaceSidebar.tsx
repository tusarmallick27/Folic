import React, { useState } from 'react';
import {
  Clock,
  FilePlus2,
  FileText,
  MessageSquare,
  Settings,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import type { SupportedLanguage } from '../../types/folic';
import type { WorkspaceDocument } from '../../utils/pdfProcessor';

export type SidebarTab = 'documents' | 'recent' | 'history' | 'settings';

const LANGUAGES: SupportedLanguage[] = [
  'English',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Hindi',
];

interface WorkspaceSidebarProps {
  documents: WorkspaceDocument[];
  activeDocId: string | null;
  onSelectDocument: (id: string) => void;
  onRemoveDocument: (id: string) => void;
  onNewDocument: () => void;
  selectedLanguage: SupportedLanguage;
  onChangeLanguage: (lang: SupportedLanguage) => void;
  userEmail: string;
  onCloseMobile?: () => void;
}

export function WorkspaceSidebar({
  documents,
  activeDocId,
  onSelectDocument,
  onRemoveDocument,
  onNewDocument,
  selectedLanguage,
  onChangeLanguage,
  userEmail,
  onCloseMobile,
}: WorkspaceSidebarProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('documents');

  const recentDocs = [...documents].reverse();
  const docsWithChats = documents.filter((d) => d.messages.length > 0);

  return (
    <aside className="flex h-full w-full flex-col justify-between bg-[#064D3B] text-[#F5F0E6] select-none">
      {/* Top Brand + New Document */}
      <div className="space-y-4 p-5 border-b border-[#B5C9A5]/15">
        <div className="flex items-center justify-between gap-2">
          <FolicLogo variant="light" size="sm" animated={false} />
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
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#E8CEAA] px-4 py-2.5 text-sm font-semibold text-[#242722] shadow-[0_8px_20px_-8px_rgba(4,24,18,0.45)] transition-all duration-150 hover:bg-[#F5F0E6] active:translate-y-[1px] cursor-pointer"
        >
          <FilePlus2 className="h-4 w-4" />
          <span>New Document</span>
        </button>

        {/* Navigation Sections */}
        <nav aria-label="Workspace sidebar sections" className="grid grid-cols-2 gap-1.5 pt-1">
          {(
            [
              { id: 'documents', label: 'My Documents', icon: FileText },
              { id: 'recent', label: 'Recent', icon: Clock },
              { id: 'history', label: 'Chat History', icon: MessageSquare },
              { id: 'settings', label: 'Settings', icon: Settings },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex min-h-[38px] items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#07382E] text-[#E8CEAA]'
                    : 'text-[#F5F0E6]/78 hover:bg-[#07382E]/50 hover:text-[#F5F0E6]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Scrollable Middle Panel */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {activeTab === 'documents' && (
          <>
            <p className="px-2 pb-1 text-[11px] font-semibold tracking-[0.14em] text-[#B5C9A5]/80">
              MY DOCUMENTS ({documents.length})
            </p>
            {documents.length === 0 ? (
              <div className="rounded-xl border border-[#B5C9A5]/15 bg-[#07382E]/55 p-4 text-xs leading-relaxed text-[#F5F0E6]/75">
                No PDFs uploaded yet. Click <span className="text-[#E8CEAA]">New Document</span> to
                begin.
              </div>
            ) : (
              <ul className="space-y-1.5">
                {documents.map((doc) => {
                  const isActive = doc.id === activeDocId;
                  return (
                    <li key={doc.id} className="group flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDocument(doc.id);
                          onCloseMobile?.();
                        }}
                        className={`flex min-w-0 flex-1 flex-col rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#07382E] text-[#F5F0E6] border border-[#E8CEAA]/35'
                            : 'text-[#F5F0E6]/82 hover:bg-[#07382E]/60'
                        }`}
                      >
                        <span className="truncate text-xs font-semibold">{doc.title}</span>
                        <span className="mt-0.5 text-[11px] text-[#B5C9A5]/78 tabular-nums">
                          {doc.pageCount} {doc.pageCount === 1 ? 'page' : 'pages'} · {doc.fileSizeLabel}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveDocument(doc.id)}
                        aria-label={`Remove ${doc.title}`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#F5F0E6]/45 opacity-80 transition-colors hover:bg-[#07382E] hover:text-[#E8CEAA] group-hover:opacity-100 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {activeTab === 'recent' && (
          <>
            <p className="px-2 pb-1 text-[11px] font-semibold tracking-[0.14em] text-[#B5C9A5]/80">
              RECENT DOCUMENTS
            </p>
            {recentDocs.length === 0 ? (
              <p className="px-2 text-xs text-[#F5F0E6]/70">
                Recently viewed documents will appear here.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {recentDocs.map((doc) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectDocument(doc.id);
                        onCloseMobile?.();
                      }}
                      className={`flex w-full flex-col rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        doc.id === activeDocId
                          ? 'bg-[#07382E] text-[#E8CEAA]'
                          : 'text-[#F5F0E6]/82 hover:bg-[#07382E]/55'
                      }`}
                    >
                      <span className="truncate text-xs font-semibold">{doc.title}</span>
                      <span className="mt-0.5 text-[11px] text-[#B5C9A5]/75">
                        Added {doc.uploadedAt}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {activeTab === 'history' && (
          <>
            <p className="px-2 pb-1 text-[11px] font-semibold tracking-[0.14em] text-[#B5C9A5]/80">
              CHAT HISTORY
            </p>
            {docsWithChats.length === 0 ? (
              <p className="px-2 text-xs leading-relaxed text-[#F5F0E6]/70">
                Questions you ask about your uploaded PDFs will be organized here by document.
              </p>
            ) : (
              <ul className="space-y-2">
                {docsWithChats.map((doc) => {
                  const lastMsg = doc.messages[doc.messages.length - 1];
                  return (
                    <li key={doc.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDocument(doc.id);
                          onCloseMobile?.();
                        }}
                        className={`flex w-full flex-col rounded-xl border border-[#B5C9A5]/15 px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          doc.id === activeDocId
                            ? 'bg-[#07382E] text-[#F5F0E6]'
                            : 'bg-[#07382E]/40 text-[#F5F0E6]/85 hover:bg-[#07382E]/70'
                        }`}
                      >
                        <span className="truncate text-xs font-semibold text-[#E8CEAA]">
                          {doc.title}
                        </span>
                        <span className="mt-1 line-clamp-2 text-[11px] text-[#F5F0E6]/75">
                          {lastMsg?.content}
                        </span>
                        <span className="mt-1 font-mono text-[10px] tabular-nums text-[#B5C9A5]/75">
                          {doc.messages.length} messages
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {activeTab === 'settings' && (
          <div className="space-y-4 px-1">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#B5C9A5]/80">
              WORKSPACE SETTINGS
            </p>

            <div className="space-y-1.5">
              <label
                htmlFor="folic-workspace-lang"
                className="block text-xs font-medium text-[#E8CEAA]"
              >
                AI Response Language
              </label>
              <select
                id="folic-workspace-lang"
                value={selectedLanguage}
                onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
                className="h-10 w-full rounded-lg border border-[#B5C9A5]/25 bg-[#07382E] px-3 text-xs text-[#F5F0E6] focus:border-[#E8CEAA] focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-[#B5C9A5]/18 bg-[#07382E]/65 p-3.5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#E8CEAA]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Document Privacy</span>
              </div>
              <p className="text-[11px] leading-relaxed text-[#F5F0E6]/78">
                Uploaded PDFs remain in your active browser session. Queries are routed through
                FOLIC’s server endpoint with no public sharing.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Bottom User Profile */}
      <div className="border-t border-[#B5C9A5]/15 bg-[#07382E]/70 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8CEAA] text-[#242722]">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#F5F0E6]">FOLIC Workspace</p>
            <p className="truncate text-[11px] text-[#B5C9A5]/80">{userEmail}</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
