import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Layers,
  Lightbulb,
  ListChecks,
  RotateCw,
  Send,
  FileText,
} from 'lucide-react';
import type { SupportedLanguage } from '../../types/folic';
import type {
  QuickActionKind,
  WorkspaceDocument,
} from '../../utils/pdfProcessor';
import { WorkspaceEmptyState3D, WorkspaceLoading3D } from './WorkspaceState3D';

const ASSISTANT_LANGUAGES: SupportedLanguage[] = [
  'English',
  'Spanish',
  'French',
  'German',
  'Japanese',
  'Hindi',
];

interface WorkspaceAssistantPanelProps {
  documentItem: WorkspaceDocument | null;
  onSendMessage: (question: string) => Promise<void>;
  onRunQuickAction: (action: QuickActionKind) => Promise<void>;
  onJumpToPage: (page: number) => void;
  isChatLoading: boolean;
  activeQuickLoading: QuickActionKind | null;
  errorMessage: string | null;
  onDismissError: () => void;
  selectedLanguage?: SupportedLanguage;
  onChangeLanguage?: (lang: SupportedLanguage) => void;
}

const QUICK_ACTIONS: Array<{
  id: QuickActionKind;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'summarize', label: 'Summarize', icon: FileText },
  { id: 'quiz', label: 'Generate Quiz', icon: HelpCircle },
  { id: 'flashcards', label: 'Create Flashcards', icon: Layers },
  { id: 'keypoints', label: 'Extract Key Points', icon: ListChecks },
  { id: 'explain_simply', label: 'Explain Simply', icon: Lightbulb },
];

interface SummarizeResult {
  overview: string;
  sections: Array<{ heading: string; summary: string; pageReference: number }>;
}

interface QuizResult {
  questions: Array<{
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    pageReference: number;
  }>;
}

interface FlashcardsResult {
  cards: Array<{
    front: string;
    back: string;
    topic: string;
    pageReference: number;
  }>;
}

interface KeyPointsResult {
  points: Array<{
    title: string;
    detail: string;
    pageReference: number;
  }>;
}

interface ExplainSimplyResult {
  explanation: string;
  analogies: string[];
  keyTerms: Array<{ term: string; plainMeaning: string; pageReference: number }>;
}

function QuickOutputRenderer({
  action,
  data,
  onJumpToPage,
}: {
  action: QuickActionKind;
  data: unknown;
  onJumpToPage: (page: number) => void;
}) {
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  if (action === 'summarize') {
    const res = data as SummarizeResult;
    return (
      <div className="space-y-3">
        <p className="text-xs leading-relaxed text-[#242722]/90">{res.overview}</p>
        <div className="space-y-2">
          {(res.sections ?? []).map((sec, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-[#064D3B]/15 bg-[#FAF7F1] p-3 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <h5 className="text-xs font-semibold text-[#064D3B]">{sec.heading}</h5>
                <button
                  type="button"
                  onClick={() => onJumpToPage(sec.pageReference)}
                  className="rounded-md bg-[#E8CEAA]/75 px-2 py-0.5 font-mono text-[10px] font-medium text-[#242722] hover:bg-[#E8CEAA] tabular-nums cursor-pointer"
                >
                  p. {sec.pageReference}
                </button>
              </div>
              <p className="text-xs leading-relaxed text-[#242722]/80">{sec.summary}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (action === 'quiz') {
    const res = data as QuizResult;
    const questions = res.questions ?? [];
    return (
      <div className="space-y-3">
        {questions.map((q, qIdx) => {
          const picked = quizAnswers[qIdx];
          const answered = picked !== undefined;
          return (
            <div
              key={qIdx}
              className="rounded-xl border border-[#064D3B]/15 bg-[#FAF7F1] p-3.5 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-semibold text-[#242722]">
                  {qIdx + 1}. {q.question}
                </p>
                <button
                  type="button"
                  onClick={() => onJumpToPage(q.pageReference)}
                  className="shrink-0 rounded-md bg-[#E8CEAA]/75 px-2 py-0.5 font-mono text-[10px] font-medium text-[#242722] hover:bg-[#E8CEAA] tabular-nums cursor-pointer"
                >
                  p. {q.pageReference}
                </button>
              </div>
              <div className="space-y-1.5">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isRight = q.correctIndex === oIdx;
                  let style =
                    'border-[#242722]/12 bg-[#F5F0E6] text-[#242722] hover:border-[#064D3B]';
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
                      onClick={() => setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                      className={`flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${style}`}
                    >
                      <span>{opt}</span>
                      {answered && isRight && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <p className="text-[11px] leading-relaxed text-[#064D3B] pt-1">
                  {q.explanation}
                </p>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (action === 'flashcards') {
    const res = data as FlashcardsResult;
    const cards = res.cards ?? [];
    if (cards.length === 0) return null;
    const safeIdx = Math.min(cardIndex, cards.length - 1);
    const activeCard = cards[safeIdx];

    return (
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => setCardFlipped((prev) => !prev)}
          className="w-full rounded-2xl border border-[#064D3B]/20 bg-[#FAF7F1] p-4 text-left shadow-sm transition-colors hover:border-[#064D3B] cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#985A40]">
            <span>
              {cardFlipped ? 'ANSWER' : 'PROMPT'} · {activeCard.topic}
            </span>
            <span className="inline-flex items-center gap-1 text-[#064D3B]">
              <RotateCw className="h-3 w-3" />
              Flip
            </span>
          </div>
          <p className="mt-2.5 font-display text-sm font-medium leading-relaxed text-[#242722]">
            {cardFlipped ? activeCard.back : activeCard.front}
          </p>
          <div className="mt-3 flex items-center justify-between text-[11px] text-[#242722]/60">
            <span className="font-mono tabular-nums">
              Card {safeIdx + 1} / {cards.length}
            </span>
            <span
              onClick={(e) => {
                e.stopPropagation();
                onJumpToPage(activeCard.pageReference);
              }}
              className="rounded bg-[#E8CEAA]/75 px-2 py-0.5 font-mono text-[10px] font-medium text-[#242722] hover:bg-[#E8CEAA]"
            >
              p. {activeCard.pageReference}
            </span>
          </div>
        </button>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setCardFlipped(false);
              setCardIndex((prev) => Math.max(0, prev - 1));
            }}
            disabled={safeIdx === 0}
            className="inline-flex items-center gap-1 rounded-lg border border-[#242722]/15 bg-[#FAF7F1] px-3 py-1.5 text-xs font-medium text-[#242722] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCardFlipped(false);
              setCardIndex((prev) => Math.min(cards.length - 1, prev + 1));
            }}
            disabled={safeIdx >= cards.length - 1}
            className="inline-flex items-center gap-1 rounded-lg border border-[#242722]/15 bg-[#FAF7F1] px-3 py-1.5 text-xs font-medium text-[#242722] disabled:opacity-40 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (action === 'keypoints') {
    const res = data as KeyPointsResult;
    return (
      <div className="space-y-2">
        {(res.points ?? []).map((pt, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-[#064D3B]/15 bg-[#FAF7F1] p-3 space-y-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#064D3B]">
                {idx + 1}. {pt.title}
              </span>
              <button
                type="button"
                onClick={() => onJumpToPage(pt.pageReference)}
                className="shrink-0 rounded-md bg-[#E8CEAA]/75 px-2 py-0.5 font-mono text-[10px] font-medium text-[#242722] hover:bg-[#E8CEAA] tabular-nums cursor-pointer"
              >
                p. {pt.pageReference}
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#242722]/80">{pt.detail}</p>
          </div>
        ))}
      </div>
    );
  }

  const res = data as ExplainSimplyResult;
  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-[#242722]/90">{res.explanation}</p>
      {Array.isArray(res.analogies) && res.analogies.length > 0 && (
        <div className="rounded-xl border border-[#064D3B]/15 bg-[#FAF7F1] p-3 space-y-1">
          <p className="text-[11px] font-semibold text-[#985A40]">Plain-Language Analogies</p>
          <ul className="list-disc pl-4 space-y-1 text-xs text-[#242722]/80">
            {res.analogies.map((a, i) => (
              <li key={i}>{a}</li>
            ))}
          </ul>
        </div>
      )}
      {Array.isArray(res.keyTerms) && res.keyTerms.length > 0 && (
        <div className="space-y-1.5">
          {res.keyTerms.map((term, i) => (
            <div
              key={i}
              className="flex items-start justify-between gap-2 rounded-lg bg-[#FAF7F1] px-3 py-2 text-xs border border-[#242722]/10"
            >
              <div>
                <span className="font-semibold text-[#064D3B]">{term.term}: </span>
                <span className="text-[#242722]/80">{term.plainMeaning}</span>
              </div>
              <button
                type="button"
                onClick={() => onJumpToPage(term.pageReference)}
                className="shrink-0 rounded bg-[#E8CEAA]/75 px-2 py-0.5 font-mono text-[10px] text-[#242722] hover:bg-[#E8CEAA] cursor-pointer"
              >
                p. {term.pageReference}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function WorkspaceAssistantPanel({
  documentItem,
  onSendMessage,
  onRunQuickAction,
  onJumpToPage,
  isChatLoading,
  activeQuickLoading,
  errorMessage,
  onDismissError,
  selectedLanguage,
  onChangeLanguage,
}: WorkspaceAssistantPanelProps) {
  const [input, setInput] = useState('');
  const [activeTab, setActiveTab] = useState<'chat' | QuickActionKind>('chat');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || !documentItem || isChatLoading) return;
    setInput('');
    setActiveTab('chat');
    await onSendMessage(trimmed);
  };

  const handleQuickActionClick = async (action: QuickActionKind) => {
    if (!documentItem) return;
    setActiveTab(action);
    if (!documentItem.quickOutputs[action]) {
      await onRunQuickAction(action);
    }
  };

  const selectedQuickOutput =
    documentItem && activeTab !== 'chat' ? documentItem.quickOutputs[activeTab] : undefined;

  return (
    <div className="flex h-full flex-col bg-[#8CA98A]/22 text-[#242722]">
      {/* Top Assistant Header */}
      <div className="border-b border-[#242722]/10 bg-[#FAF7F1]/85 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-base font-semibold text-[#242722]">
              AI Document Assistant
            </h3>
            <p className="truncate text-[11px] text-[#064D3B]">
              {documentItem
                ? `Grounded in ${documentItem.title}`
                : 'Upload a PDF to start asking questions'}
            </p>
          </div>
          {onChangeLanguage ? (
            <select
              aria-label="AI response language"
              value={selectedLanguage ?? documentItem?.language ?? 'English'}
              onChange={(e) => onChangeLanguage(e.target.value as SupportedLanguage)}
              className="h-7 shrink-0 rounded-lg border border-[#064D3B]/20 bg-[#F5F0E6] px-2 font-mono text-[11px] text-[#985A40] focus:border-[#064D3B] focus:outline-none cursor-pointer"
            >
              {ASSISTANT_LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          ) : documentItem ? (
            <span className="font-mono text-[11px] tabular-nums text-[#985A40]">
              {documentItem.language}
            </span>
          ) : null}
        </div>

        {/* Quick Actions Bar */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_ACTIONS.map((qa) => {
            const Icon = qa.icon;
            const isActive = activeTab === qa.id;
            const isLoading = activeQuickLoading === qa.id;
            return (
              <button
                key={qa.id}
                type="button"
                disabled={!documentItem || Boolean(activeQuickLoading)}
                onClick={() => handleQuickActionClick(qa.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-150 disabled:opacity-45 cursor-pointer ${
                  isActive
                    ? 'bg-[#064D3B] text-[#F5F0E6]'
                    : 'bg-[#E8CEAA] text-[#242722] hover:bg-[#dfc095]'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{isLoading ? 'Working...' : qa.label}</span>
              </button>
            );
          })}
          {activeTab !== 'chat' && (
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className="inline-flex items-center rounded-full border border-[#242722]/20 bg-[#FAF7F1] px-3 py-1.5 text-[11px] font-medium text-[#242722] hover:border-[#064D3B] cursor-pointer"
            >
              Back to Chat
            </button>
          )}
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="mx-4 mt-3 flex items-start justify-between gap-2 rounded-xl border border-[#985A40]/40 bg-[#FAF7F1] px-3.5 py-2.5 text-xs text-[#985A40]"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-[11px] font-semibold underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Assistant Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {!documentItem ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center rounded-2xl border border-[#242722]/10 bg-[#FAF7F1]/75 p-6 text-center">
            <WorkspaceEmptyState3D />
            <p className="mt-2 font-display text-base font-semibold text-[#242722]">
              Waiting for a Document
            </p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#242722]/70">
              Once you upload a PDF, FOLIC generates suggested questions, grounded answers with
              page citations, quizzes, and flashcards.
            </p>
          </div>
        ) : activeTab !== 'chat' ? (
          activeQuickLoading === activeTab ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center rounded-2xl bg-[#FAF7F1]/80 p-6 text-center">
              <WorkspaceLoading3D />
              <p className="mt-3 text-xs font-medium text-[#064D3B]">
                Generating structured output from your PDF...
              </p>
            </div>
          ) : selectedQuickOutput ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#064D3B]">
                  {QUICK_ACTIONS.find((a) => a.id === activeTab)?.label}
                </span>
                <button
                  type="button"
                  onClick={() => onRunQuickAction(activeTab)}
                  disabled={Boolean(activeQuickLoading)}
                  className="text-[11px] font-medium text-[#985A40] hover:underline cursor-pointer"
                >
                  Regenerate
                </button>
              </div>
              <QuickOutputRenderer
                action={activeTab}
                data={selectedQuickOutput.data}
                onJumpToPage={onJumpToPage}
              />
            </div>
          ) : null
        ) : (
          <>
            {/* Overview & Suggested Questions */}
            {documentItem.analysisStatus === 'analyzing' ? (
              <div className="rounded-2xl border border-[#064D3B]/15 bg-[#FAF7F1] p-5 text-center">
                <WorkspaceLoading3D />
                <p className="mt-2 text-xs font-medium text-[#064D3B]">
                  Reading document structure and preparing starter questions...
                </p>
              </div>
            ) : (
              documentItem.overview && (
                <div className="rounded-2xl border border-[#064D3B]/15 bg-[#FAF7F1] p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#064D3B]">
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Document Overview</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#242722]/82">
                    {documentItem.overview}
                  </p>
                </div>
              )
            )}

            {documentItem.suggestedQuestions.length > 0 &&
              documentItem.messages.length === 0 && (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold tracking-wider text-[#242722]/65">
                    SUGGESTED QUESTIONS
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {documentItem.suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={isChatLoading}
                        onClick={() => onSendMessage(q)}
                        className="rounded-xl border border-[#064D3B]/18 bg-[#FAF7F1] px-3.5 py-2.5 text-left text-xs font-medium text-[#242722] transition-colors hover:border-[#064D3B] hover:bg-[#E8CEAA]/45 cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            {/* Chat Thread */}
            <div className="space-y-3">
              {documentItem.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-2xl p-3.5 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'ml-6 bg-[#064D3B] text-[#F5F0E6]'
                      : 'mr-2 border border-[#242722]/10 bg-[#FAF7F1] text-[#242722]'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>

                  {/* Source Citations & Page References */}
                  {msg.role === 'assistant' && msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 border-t border-[#242722]/10 pt-2.5 space-y-1.5">
                      <p className="text-[10px] font-semibold tracking-wider text-[#985A40]">
                        SOURCE CITATIONS
                      </p>
                      {msg.citations.map((cite, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => onJumpToPage(cite.pageNumber)}
                          className="flex w-full items-start justify-between gap-2 rounded-lg bg-[#F5F0E6] px-2.5 py-2 text-left transition-colors hover:bg-[#E8CEAA]/65 cursor-pointer"
                        >
                          <span className="line-clamp-2 text-[11px] text-[#242722]/80">
                            “{cite.excerpt}”
                          </span>
                          <span className="shrink-0 rounded bg-[#064D3B] px-2 py-0.5 font-mono text-[10px] font-medium text-[#F5F0E6] tabular-nums">
                            Page {cite.pageNumber}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Follow-up Prompts */}
                  {msg.role === 'assistant' &&
                    msg.followUpQuestions &&
                    msg.followUpQuestions.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {msg.followUpQuestions.map((fq) => (
                          <button
                            key={fq}
                            type="button"
                            disabled={isChatLoading}
                            onClick={() => onSendMessage(fq)}
                            className="rounded-lg border border-[#064D3B]/20 bg-[#F5F0E6] px-2.5 py-1 text-[11px] text-[#064D3B] hover:bg-[#E8CEAA]/50 cursor-pointer"
                          >
                            {fq}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {isChatLoading && (
                <div className="mr-4 rounded-2xl border border-[#242722]/10 bg-[#FAF7F1] p-4 text-xs text-[#064D3B]">
                  Searching document pages and drafting cited answer...
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Chat Input Form */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-[#242722]/10 bg-[#FAF7F1] p-3.5"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={!documentItem || isChatLoading}
            placeholder={
              documentItem
                ? 'Ask a question about this PDF...'
                : 'Upload a PDF to ask questions...'
            }
            aria-label="Ask a question about your uploaded document"
            className="h-11 flex-1 rounded-xl border border-[#242722]/18 bg-[#F5F0E6] px-3.5 text-xs text-[#242722] placeholder:text-[#242722]/45 focus:border-[#064D3B] focus:outline-none disabled:opacity-55"
          />
          <button
            type="submit"
            disabled={!documentItem || !input.trim() || isChatLoading}
            aria-label="Send question"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#064D3B] text-[#F5F0E6] transition-colors hover:bg-[#07382E] disabled:opacity-45 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
