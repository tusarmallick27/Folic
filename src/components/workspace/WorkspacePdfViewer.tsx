import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import {
  ChevronLeft,
  ChevronRight,
  FileUp,
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { loadPdfProxy, type WorkspaceDocument } from '../../utils/pdfProcessor';
import { WorkspaceEmptyState3D, WorkspaceLoading3D } from './WorkspaceState3D';

interface WorkspacePdfViewerProps {
  documentItem: WorkspaceDocument | null;
  currentPage: number;
  onChangePage: (page: number) => void;
  onUploadFile: (file: File) => void;
  isUploading: boolean;
  uploadProgress?: number | null;
  uploadStage?: string | null;
  uploadError: string | null;
}

export function WorkspacePdfViewer({
  documentItem,
  currentPage,
  onChangePage,
  onUploadFile,
  isUploading,
  uploadProgress,
  uploadStage,
  uploadError,
}: WorkspacePdfViewerProps) {
  const [zoom, setZoom] = useState<number>(1.0);
  const [viewMode, setViewMode] = useState<'pdf' | 'extracted'>('pdf');
  const [searchQuery, setSearchQuery] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [pdfProxy, setPdfProxy] = useState<PDFDocumentProxy | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load PDFDocumentProxy whenever active document changes
  useEffect(() => {
    let cancelled = false;
    let destroyDoc: (() => Promise<void>) | null = null;

    if (!documentItem || !documentItem.pdfBytes) {
      setPdfProxy(null);
      return;
    }

    setRenderError(null);
    loadPdfProxy(documentItem.pdfBytes)
      .then(({ doc, destroy }) => {
        if (cancelled) {
          destroy().catch(() => {});
          return;
        }
        destroyDoc = destroy;
        setPdfProxy(doc);
      })
      .catch(() => {
        if (!cancelled) {
          setRenderError('Could not render PDF pages. Extracted content remains available.');
        }
      });

    return () => {
      cancelled = true;
      if (destroyDoc) {
        destroyDoc().catch(() => {});
      }
    };
  }, [documentItem?.id, documentItem?.pdfBytes]);

  // Render active page to canvas
  useEffect(() => {
    if (!pdfProxy || viewMode !== 'pdf') return;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;

    const renderPage = async () => {
      try {
        const clampedPage = Math.max(1, Math.min(currentPage, pdfProxy.numPages));
        const page = await pdfProxy.getPage(clampedPage);
        if (cancelled) return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: zoom * dpr });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
        canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;

        renderTask = page.render({ canvas, viewport });
        await renderTask.promise;
      } catch (err) {
        if (!cancelled && (err as { name?: string })?.name !== 'RenderingCancelledException') {
          setRenderError('Unable to draw this PDF page.');
        }
      }
    };

    renderPage();

    return () => {
      cancelled = true;
      if (renderTask) {
        renderTask.cancel();
      }
    };
  }, [pdfProxy, currentPage, zoom, viewMode]);

  const searchMatches = useMemo(() => {
    if (!documentItem || !searchQuery.trim()) return [];
    const q = searchQuery.trim().toLowerCase();
    return documentItem.pages
      .filter((p) => p.text.toLowerCase().includes(q))
      .map((p) => p.pageNumber);
  }, [documentItem, searchQuery]);

  const activePageText = useMemo(() => {
    if (!documentItem) return '';
    return (
      documentItem.pages.find((p) => p.pageNumber === currentPage)?.text ??
      'No extractable text found on this page.'
    );
  }, [documentItem, currentPage]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onUploadFile(file);
  };

  const renderHighlightedText = (text: string, query: string) => {
    if (!query.trim()) return text;
    const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
      idx % 2 === 1 ? (
        <mark key={idx} className="rounded bg-[#E8CEAA] px-0.5 text-[#242722]">
          {part}
        </mark>
      ) : (
        <React.Fragment key={idx}>{part}</React.Fragment>
      )
    );
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#F5F0E6] text-[#242722] transition-colors ${
        isDragging ? 'ring-2 ring-inset ring-[#064D3B]' : ''
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onUploadFile(f);
          e.target.value = '';
        }}
        className="sr-only"
        aria-label="Upload PDF file"
      />

      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242722]/12 bg-[#FAF7F1] px-4 py-3">
        <div className="min-w-0 flex-1">
          {documentItem ? (
            <div>
              <h3 className="truncate font-display text-base font-semibold text-[#242722]">
                {documentItem.title}
              </h3>
              <p className="text-[11px] text-[#242722]/65 tabular-nums">
                {documentItem.fileName} · {documentItem.pageCount}{' '}
                {documentItem.pageCount === 1 ? 'page' : 'pages'} · {documentItem.fileSizeLabel}
              </p>
            </div>
          ) : (
            <div>
              <h3 className="font-display text-base font-semibold text-[#242722]">
                PDF Reading Stage
              </h3>
              <p className="text-[11px] text-[#242722]/65">
                Upload a PDF to view pages and extracted text
              </p>
            </div>
          )}
        </div>

        {/* Controls */}
        {documentItem && (
          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center rounded-lg bg-[#E8CEAA]/45 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('pdf')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'pdf'
                    ? 'bg-[#064D3B] text-[#F5F0E6]'
                    : 'text-[#242722]/75 hover:text-[#242722]'
                }`}
              >
                PDF View
              </button>
              <button
                type="button"
                onClick={() => setViewMode('extracted')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'extracted'
                    ? 'bg-[#064D3B] text-[#F5F0E6]'
                    : 'text-[#242722]/75 hover:text-[#242722]'
                }`}
              >
                Extracted Text
              </button>
            </div>

            {/* Page Navigation */}
            <div className="flex items-center gap-1 rounded-lg border border-[#242722]/15 bg-[#F5F0E6] px-1.5 py-1">
              <button
                type="button"
                onClick={() => onChangePage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                className="flex h-7 w-7 items-center justify-center rounded text-[#242722] hover:bg-[#E8CEAA]/60 disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-1.5 font-mono text-xs tabular-nums text-[#242722]">
                {currentPage} / {documentItem.pageCount}
              </span>
              <button
                type="button"
                onClick={() => onChangePage(Math.min(documentItem.pageCount, currentPage + 1))}
                disabled={currentPage >= documentItem.pageCount}
                aria-label="Next page"
                className="flex h-7 w-7 items-center justify-center rounded text-[#242722] hover:bg-[#E8CEAA]/60 disabled:opacity-35 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Zoom Controls */}
            {viewMode === 'pdf' && (
              <div className="flex items-center gap-1 rounded-lg border border-[#242722]/15 bg-[#F5F0E6] px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out"
                  className="flex h-7 w-7 items-center justify-center rounded text-[#242722] hover:bg-[#E8CEAA]/60 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <span className="w-11 text-center font-mono text-xs tabular-nums">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in"
                  className="flex h-7 w-7 items-center justify-center rounded text-[#242722] hover:bg-[#E8CEAA]/60 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1.0)}
                  aria-label="Reset zoom"
                  className="flex h-7 w-7 items-center justify-center rounded text-[#242722]/70 hover:bg-[#E8CEAA]/60 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Search Bar when document is active */}
      {documentItem && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#242722]/10 bg-[#FAF7F1]/70 px-4 py-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#242722]/45" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search extracted document content..."
              className="h-8 w-full rounded-lg border border-[#242722]/15 bg-[#F5F0E6] pl-8 pr-3 text-xs text-[#242722] placeholder:text-[#242722]/45 focus:border-[#064D3B] focus:outline-none"
            />
          </div>

          {searchQuery.trim() && (
            <div className="flex items-center gap-1.5 text-xs text-[#064D3B]">
              <span className="font-mono tabular-nums">
                {searchMatches.length}{' '}
                {searchMatches.length === 1 ? 'page match' : 'page matches'}
              </span>
              {searchMatches.slice(0, 5).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChangePage(p)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                    p === currentPage
                      ? 'bg-[#064D3B] text-[#F5F0E6]'
                      : 'bg-[#E8CEAA]/65 text-[#242722] hover:bg-[#E8CEAA]'
                  }`}
                >
                  p.{p}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Main Content Body */}
      <div className="flex-1 overflow-auto p-5">
        {isUploading ? (
          <div className="flex h-full min-h-[340px] flex-col items-center justify-center text-center">
            <WorkspaceLoading3D />
            <h4 className="mt-4 font-display text-xl font-semibold text-[#242722]">
              {uploadStage || 'Extracting & Preparing Document'}
            </h4>
            <p className="mt-1.5 max-w-sm text-sm text-[#242722]/70">
              Reading PDF pages, storing securely in your private archive, and preparing cited answers.
            </p>
            {typeof uploadProgress === 'number' && (
              <div className="mt-4 w-56 space-y-1.5">
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#E8CEAA]/60">
                  <div
                    className="h-full rounded-full bg-[#064D3B] transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(8, uploadProgress))}%` }}
                  />
                </div>
                <p className="font-mono text-[11px] tabular-nums text-[#064D3B]">
                  {uploadProgress}%
                </p>
              </div>
            )}
          </div>
        ) : !documentItem ? (
          <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#064D3B]/30 bg-[#FAF7F1] p-8 text-center">
            <WorkspaceEmptyState3D />
            <h4 className="mt-4 font-display text-2xl font-semibold text-[#242722]">
              Upload a PDF to Begin
            </h4>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-[#242722]/72">
              Drop a PDF document here or select one from your computer to store it in your private
              FOLIC archive, search extracted text, and ask grounded AI questions.
            </p>

            {uploadError && (
              <p role="alert" className="mt-3 text-xs font-semibold text-[#985A40]">
                {uploadError}
              </p>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#E8CEAA] px-6 py-2.5 text-sm font-semibold text-[#242722] shadow-[0_10px_24px_-10px_rgba(152,90,64,0.35)] transition-all hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
            >
              <FileUp className="h-4 w-4" />
              <span>Select PDF Document</span>
            </button>
          </div>
        ) : viewMode === 'pdf' ? (
          documentItem.pdfBytes ? (
            <div className="flex flex-col items-center">
              {renderError && (
                <div className="mb-3 rounded-xl border border-[#985A40]/35 bg-[#E8CEAA]/45 px-4 py-2 text-xs text-[#985A40]">
                  {renderError}
                </div>
              )}
              <div className="overflow-auto rounded-xl border border-[#242722]/15 bg-white p-2 shadow-[0_16px_40px_-16px_rgba(7,56,46,0.22)]">
                <canvas ref={canvasRef} className="block max-w-full" />
              </div>
            </div>
          ) : (
            <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-2xl border border-[#064D3B]/15 bg-[#FAF7F1] p-6 text-center">
              <WorkspaceLoading3D />
              <p className="mt-3 text-sm font-semibold text-[#242722]">
                {documentItem.pdfLoading
                  ? 'Retrieving PDF from private storage...'
                  : 'PDF file preview is stored privately'}
              </p>
              <p className="mt-1 max-w-sm text-xs text-[#242722]/70">
                Extracted text, search, and AI citations are ready immediately, or switch to
                Extracted Text view above.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('extracted')}
                className="mt-4 rounded-full bg-[#064D3B] px-4 py-2 text-xs font-semibold text-[#F5F0E6] hover:bg-[#07382E] cursor-pointer"
              >
                View Extracted Text
              </button>
            </div>
          )
        ) : (
          <div className="mx-auto max-w-2xl rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between border-b border-[#242722]/10 pb-3">
              <span className="font-mono text-xs font-medium text-[#985A40] tabular-nums">
                EXTRACTED CONTENT · PAGE {currentPage} OF {documentItem.pageCount}
              </span>
              <span className="font-mono text-xs text-[#242722]/55 tabular-nums">
                {activePageText.length} chars
              </span>
            </div>
            <p className="whitespace-pre-wrap text-sm leading-7 text-[#242722]/88">
              {renderHighlightedText(activePageText, searchQuery)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
