import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, CheckCircle2, FileText, HelpCircle, Mail, ShieldCheck, X } from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';

export type FooterModalKind =
  | 'help-center'
  | 'documentation'
  | 'contact'
  | 'privacy'
  | 'terms'
  | null;

interface FooterModalsProps {
  activeModal: FooterModalKind;
  onClose: () => void;
  onNavigateSection: (sectionId: string) => void;
}

const HELP_TOPICS = [
  {
    q: 'How do I upload and analyze a PDF document?',
    a: 'Scroll to the FOLIC Workspace section and click "Upload PDF" or drag any standard PDF file into the drop zone. Text is extracted page-by-page directly in your browser before generating your overview and suggested questions.',
  },
  {
    q: 'How do page-level source citations work?',
    a: 'Every answer, summary, quiz item, and flashcard produced in the workspace is grounded in your uploaded pages and includes explicit page references so you can jump straight to the matching page in the center viewer.',
  },
  {
    q: 'What if my PDF is scanned or image-based?',
    a: 'When a PDF has little or no embedded text layer, FOLIC automatically falls back to direct multimodal PDF understanding (for files up to 10 MB) so you can still ask questions and extract key points.',
  },
  {
    q: 'Can I read documents and receive explanations in another language?',
    a: 'Yes. Select your preferred response language from the Workspace sidebar selector to ask questions, summarize chapters, and generate study materials in multiple languages.',
  },
];

const DOC_SECTIONS = [
  {
    title: '01. Document Ingestion & Parsing',
    body: 'Uploaded PDFs are read client-side using PDF.js. Text is indexed per page with original page numbers preserved, keeping document structure intact for precise citation lookup.',
  },
  {
    title: '02. Grounded Conversational Q&A',
    body: 'Questions submitted in the Assistant panel are paired exclusively with your active document context. Responses return structured insights along with supporting page numbers.',
  },
  {
    title: '03. Quick Learning Actions',
    body: 'Use Summarize, Generate Quiz, Create Flashcards, Extract Key Points, or Explain Simply to turn dense chapters into structured briefs or interactive study decks.',
  },
  {
    title: '04. Viewer Controls & Search',
    body: 'Navigate pages sequentially, adjust zoom scale, switch between rendered PDF pages and extracted readable text, and search across pages inside the center reader.',
  },
];

export function FooterModals({
  activeModal,
  onClose,
  onNavigateSection,
}: FooterModalsProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Inquiry');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!activeModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal, onClose]);

  useEffect(() => {
    setFormError(null);
    setSubmitted(false);
  }, [activeModal]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (trimmedMessage.length < 10) {
      setFormError('Please include a brief message (at least 10 characters).');
      return;
    }

    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  const modalMeta: Record<
    Exclude<FooterModalKind, null>,
    { kicker: string; title: string; icon: React.ReactNode }
  > = {
    'help-center': {
      kicker: 'Resources · Help Center',
      title: 'Frequently Asked Guidance',
      icon: <HelpCircle className="h-5 w-5 text-[#E8CEAA]" />,
    },
    documentation: {
      kicker: 'Resources · Documentation',
      title: 'FOLIC Workspace Reference',
      icon: <BookOpen className="h-5 w-5 text-[#E8CEAA]" />,
    },
    contact: {
      kicker: 'Company · Contact',
      title: 'Reach the FOLIC Team',
      icon: <Mail className="h-5 w-5 text-[#E8CEAA]" />,
    },
    privacy: {
      kicker: 'Company · Privacy Policy',
      title: 'Privacy & Document Stewardship',
      icon: <ShieldCheck className="h-5 w-5 text-[#E8CEAA]" />,
    },
    terms: {
      kicker: 'Company · Legal',
      title: 'Terms and Conditions',
      icon: <FileText className="h-5 w-5 text-[#E8CEAA]" />,
    },
  };

  return (
    <AnimatePresence>
      {activeModal && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="folic-footer-modal-title"
        >
          <div
            className="absolute inset-0 bg-[#07382E]/80 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: FOLIC_MOTION.easeEditorial }}
            className="relative z-10 flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] border border-[#8CA98A]/30 bg-[#F5F0E6] text-[#242722] shadow-[0_32px_80px_-20px_rgba(4,24,18,0.65)]"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#8CA98A]/25 bg-[#07382E] px-6 py-5 text-[#F5F0E6]">
              <div className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#8CA98A]/30 bg-[#064D3B]">
                  {modalMeta[activeModal].icon}
                </div>
                <div>
                  <p className="font-mono text-xs tracking-wide text-[#B5C9A5]">
                    {modalMeta[activeModal].kicker}
                  </p>
                  <h3
                    id="folic-footer-modal-title"
                    className="mt-0.5 font-display text-2xl font-semibold tracking-tight text-[#F5F0E6]"
                  >
                    {modalMeta[activeModal].title}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#F5F0E6]/75 transition-colors hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="overflow-y-auto px-6 py-6 sm:px-7">
              {activeModal === 'help-center' && (
                <div className="space-y-4">
                  {HELP_TOPICS.map((item) => (
                    <div
                      key={item.q}
                      className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4"
                    >
                      <h4 className="font-display text-base font-semibold text-[#064D3B]">
                        {item.q}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#242722]/80">{item.a}</p>
                    </div>
                  ))}
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateSection('workspace');
                      }}
                      className="inline-flex min-h-[42px] items-center rounded-full bg-[#064D3B] px-5 py-2 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#07382E] cursor-pointer"
                    >
                      Open Document Workspace
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'documentation' && (
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed text-[#242722]/80">
                    FOLIC pairs browser-local PDF extraction with grounded AI synthesis so every
                    response stays verifiable against your source document.
                  </p>
                  <div className="divide-y divide-[#242722]/10 rounded-xl border border-[#242722]/10 bg-[#FAF7F1] px-5">
                    {DOC_SECTIONS.map((sec) => (
                      <div key={sec.title} className="py-4">
                        <h4 className="font-display text-base font-semibold text-[#242722]">
                          {sec.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-[#242722]/78">
                          {sec.body}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigateSection('how-it-works');
                      }}
                      className="inline-flex min-h-[42px] items-center rounded-full bg-[#064D3B] px-5 py-2 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#07382E] cursor-pointer"
                    >
                      View Workflow Overview
                    </button>
                  </div>
                </div>
              )}

              {activeModal === 'contact' && (
                <div>
                  {submitted ? (
                    <div className="rounded-2xl border border-[#8CA98A]/35 bg-[#FAF7F1] p-6 text-center">
                      <CheckCircle2 className="mx-auto h-10 w-10 text-[#064D3B]" />
                      <h4 className="mt-3 font-display text-xl font-semibold text-[#242722]">
                        Message Received
                      </h4>
                      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#242722]/78">
                        Thank you for reaching out to FOLIC. Your inquiry regarding{' '}
                        <span className="font-medium text-[#064D3B]">{topic}</span> has been
                        recorded for review.
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-5 inline-flex min-h-[42px] items-center rounded-full bg-[#064D3B] px-6 py-2 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#07382E] cursor-pointer"
                      >
                        Done
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-4" noValidate>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="folic-contact-name"
                            className="block text-xs font-semibold text-[#242722]"
                          >
                            Full Name
                          </label>
                          <input
                            id="folic-contact-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Your name"
                            className="w-full rounded-xl border border-[#242722]/18 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#242722] placeholder:text-[#242722]/45 focus:border-[#064D3B] focus:outline-none"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="folic-contact-email"
                            className="block text-xs font-semibold text-[#242722]"
                          >
                            Email Address
                          </label>
                          <input
                            id="folic-contact-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@domain.com"
                            className="w-full rounded-xl border border-[#242722]/18 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#242722] placeholder:text-[#242722]/45 focus:border-[#064D3B] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="folic-contact-topic"
                          className="block text-xs font-semibold text-[#242722]"
                        >
                          Topic
                        </label>
                        <select
                          id="folic-contact-topic"
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          className="w-full rounded-xl border border-[#242722]/18 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#242722] focus:border-[#064D3B] focus:outline-none"
                        >
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Academic & Research Use">Academic &amp; Research Use</option>
                          <option value="Workspace Feedback">Workspace Feedback</option>
                          <option value="Privacy & Security">Privacy &amp; Security</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="folic-contact-message"
                          className="block text-xs font-semibold text-[#242722]"
                        >
                          Message
                        </label>
                        <textarea
                          id="folic-contact-message"
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="How can we help with your document workflow?"
                          className="w-full resize-none rounded-xl border border-[#242722]/18 bg-[#FAF7F1] px-3.5 py-2.5 text-sm text-[#242722] placeholder:text-[#242722]/45 focus:border-[#064D3B] focus:outline-none"
                        />
                      </div>

                      {formError && (
                        <p className="text-xs font-medium text-[#985A40]" role="alert">
                          {formError}
                        </p>
                      )}

                      <div className="flex items-center justify-end gap-3 pt-1">
                        <button
                          type="button"
                          onClick={onClose}
                          className="min-h-[42px] rounded-full border border-[#242722]/20 px-4 py-2 text-xs font-medium text-[#242722] hover:border-[#064D3B] cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="min-h-[42px] rounded-full bg-[#064D3B] px-6 py-2 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#07382E] cursor-pointer"
                        >
                          Send Message
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {activeModal === 'privacy' && (
                <div className="space-y-4 text-sm leading-relaxed text-[#242722]/82">
                  <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4">
                    <h4 className="font-display text-base font-semibold text-[#064D3B]">
                      Local-First Document Extraction
                    </h4>
                    <p className="mt-1">
                      PDF parsing and page rendering run directly inside your browser session. Only
                      the document passages required to fulfill your active request are transmitted
                      through FOLIC&apos;s server endpoint.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4">
                    <h4 className="font-display text-base font-semibold text-[#064D3B]">
                      Session-Scoped Processing &amp; API Isolation
                    </h4>
                    <p className="mt-1">
                      All AI model credentials remain isolated on the server. FOLIC does not sell
                      document contents or embed third-party advertising trackers.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4">
                    <h4 className="font-display text-base font-semibold text-[#064D3B]">
                      Your Control Over Documents
                    </h4>
                    <p className="mt-1">
                      Uploaded documents remain scoped to your active browser workspace and clear
                      when you remove them or refresh your session.
                    </p>
                  </div>
                </div>
              )}

              {activeModal === 'terms' && (
                <div className="space-y-4 text-sm leading-relaxed text-[#242722]/82">
                  <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4">
                    <h4 className="font-display text-base font-semibold text-[#064D3B]">
                      1. Authorized Document Use
                    </h4>
                    <p className="mt-1">
                      By uploading PDFs into FOLIC, you confirm that you have the right to process,
                      summarize, and study the submitted materials.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4">
                    <h4 className="font-display text-base font-semibold text-[#064D3B]">
                      2. Citation Verification
                    </h4>
                    <p className="mt-1">
                      FOLIC provides page-level source citations to support careful reading. Always
                      verify critical legal, medical, financial, or academic conclusions against the
                      original document pages.
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-4">
                    <h4 className="font-display text-base font-semibold text-[#064D3B]">
                      3. Acceptable Service Conduct
                    </h4>
                    <p className="mt-1">
                      Users agree not to submit unlawful content, attempt automated scraping of
                      server endpoints, or bypass workspace rate protections.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
