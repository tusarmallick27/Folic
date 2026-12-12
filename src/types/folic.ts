export type SupportedLanguage =
  | 'English'
  | 'Spanish'
  | 'French'
  | 'German'
  | 'Japanese'
  | 'Hindi';

export interface SourceCitation {
  id: string;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  excerpt: string;
}

export interface ChapterSummary {
  chapterNumber: number;
  title: string;
  pageRange: string;
  keyTakeaways: string[];
  summary: string;
}

export interface ExtractedConcept {
  id: string;
  term: string;
  definition: string;
  importance: 'core' | 'supporting';
  pageReference: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  citationPage: number;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic: string;
  pageReference: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: SourceCitation[];
  language?: SupportedLanguage;
  createdAt: string;
}

export interface DocumentSummary {
  executiveSummary: string;
  readingTimeMinutes: number;
  chapters: ChapterSummary[];
  concepts: ExtractedConcept[];
}

export interface DocumentItem {
  id: string;
  title: string;
  author?: string;
  pageCount: number;
  fileSizeLabel: string;
  uploadedAt: string;
  language: SupportedLanguage;
  summary?: DocumentSummary;
}

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  preferredLanguage: SupportedLanguage;
  createdAt?: string;
  updatedAt?: string;
}

export type StudyArtifactType =
  | 'summarize'
  | 'quiz'
  | 'flashcards'
  | 'keypoints'
  | 'explain_simply';

export interface SavedStudyArtifact {
  id: string;
  documentId: string;
  documentTitle: string;
  artifactType: StudyArtifactType;
  title: string;
  payload: unknown;
  updatedAt: string;
}

export type DocumentHistoryEventType =
  | 'uploaded'
  | 'opened'
  | 'chatted'
  | 'summarized'
  | 'flashcards_created'
  | 'quiz_created'
  | 'study_action';

export interface DocumentHistoryEntry {
  id: string;
  documentId: string | null;
  documentTitle: string;
  eventType: DocumentHistoryEventType;
  detail: string | null;
  createdAt: string;
}

export type DashboardSection =
  | 'workspace'
  | 'overview'
  | 'documents'
  | 'history'
  | 'chats'
  | 'summaries'
  | 'flashcards'
  | 'quizzes'
  | 'settings';

