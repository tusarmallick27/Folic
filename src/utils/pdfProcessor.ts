import * as pdfjsLib from 'pdfjs-dist';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { SupportedLanguage } from '../types/folic';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface ExtractedPdfPage {
  pageNumber: number;
  text: string;
}

export interface WorkspaceCitation {
  pageNumber: number;
  excerpt: string;
}

export interface WorkspaceMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: WorkspaceCitation[];
  followUpQuestions?: string[];
  createdAt: string;
}

export type QuickActionKind =
  | 'summarize'
  | 'quiz'
  | 'flashcards'
  | 'keypoints'
  | 'explain_simply';

export interface QuickActionOutput {
  action: QuickActionKind;
  generatedAt: string;
  data: unknown;
}

export interface WorkspaceDocument {
  id: string;
  title: string;
  fileName: string;
  fileSizeLabel: string;
  fileSizeBytes?: number;
  storagePath?: string;
  pageCount: number;
  uploadedAt: string;
  lastOpenedAt?: string;
  pages: ExtractedPdfPage[];
  pdfBytes: Uint8Array | null;
  pdfLoading?: boolean;
  pdfBase64?: string;
  overview?: string;
  suggestedQuestions: string[];
  messages: WorkspaceMessage[];
  quickOutputs: Partial<Record<QuickActionKind, QuickActionOutput>>;
  language: SupportedLanguage;
  analysisStatus: 'analyzing' | 'ready' | 'error';
  analysisError?: string;
}

const MAX_FILE_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_FALLBACK_BASE64_BYTES = 10 * 1024 * 1024; // 10 MB for scanned PDF fallback

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export async function processPdfFile(file: File): Promise<{
  title: string;
  fileName: string;
  fileSizeLabel: string;
  pageCount: number;
  pages: ExtractedPdfPage[];
  pdfBytes: Uint8Array;
  pdfBase64?: string;
}> {
  const isPdf =
    file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    throw new Error('Only PDF (.pdf) documents are supported.');
  }
  if (file.size === 0) {
    throw new Error('The selected PDF file is empty.');
  }
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('PDF exceeds the 20 MB workspace limit.');
  }

  const rawBuffer = await file.arrayBuffer();
  // Clone bytes for storage because PDF.js transfers the buffer to its worker
  const storedBytes = new Uint8Array(rawBuffer.slice(0));
  const workerCopy = new Uint8Array(rawBuffer.slice(0));

  const loadingTask = pdfjsLib.getDocument({ data: workerCopy });
  const pdfDoc: PDFDocumentProxy = await loadingTask.promise;

  const pages: ExtractedPdfPage[] = [];
  let totalChars = 0;

  try {
    for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
      const page = await pdfDoc.getPage(pageNum);
      const content = await page.getTextContent();
      const strings = content.items
        .map((item) => ('str' in item && typeof item.str === 'string' ? item.str : ''))
        .filter(Boolean);
      const joined = strings.join(' ').replace(/\s+/g, ' ').trim();
      totalChars += joined.length;
      pages.push({ pageNumber: pageNum, text: joined });
    }
  } finally {
    await loadingTask.destroy();
  }

  let pdfBase64: string | undefined;
  if (totalChars < 80 && rawBuffer.byteLength <= MAX_FALLBACK_BASE64_BYTES) {
    pdfBase64 = arrayBufferToBase64(rawBuffer);
  }

  const cleanTitle = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();

  return {
    title: cleanTitle || file.name,
    fileName: file.name,
    fileSizeLabel: formatBytes(file.size),
    pageCount: pages.length,
    pages,
    pdfBytes: storedBytes,
    pdfBase64,
  };
}

export async function loadPdfProxy(
  pdfBytes: Uint8Array
): Promise<{ doc: PDFDocumentProxy; destroy: () => Promise<void> }> {
  const copy = new Uint8Array(pdfBytes);
  const task = pdfjsLib.getDocument({ data: copy });
  const doc = await task.promise;
  return {
    doc,
    destroy: () => task.destroy(),
  };
}
