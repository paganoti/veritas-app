"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertCircle,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  RotateCcw,
  Terminal,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type {
  PDFDocumentProxy,
  RenderTask,
} from "pdfjs-dist/types/src/display/api";
import type { AuthorityTier } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";

interface PdfReaderClientProps {
  docCode: string;
  title: string;
  author: string;
  authorityTier: AuthorityTier;
  publisher: string;
  copyrightStatus: string;
  totalPagesHint: number | null;
  officialExternalLinks?: Array<{ label: string; url: string; note?: string }>;
}

interface PdfCanvasViewerProps {
  docCode: string;
  title: string;
  pdfData: ArrayBuffer;
  initialPage: number;
  initialBookmarks: number[];
  onProgressChange: (
    currentPage: number,
    totalPages: number,
    bookmarks: number[]
  ) => void;
  onClose: () => void;
}

const MIN_ZOOM = 0.6;
const MAX_ZOOM = 2.2;
const ZOOM_STEP = 0.15;

/**
 * Componente carregado dinamicamente (ssr: false) APENAS quando o usuário abre
 * o leitor integrado e o endpoint local retorna o PDF (HTTP 200).
 * Nunca inclui `pdfjs-dist` no bundle inicial nem realiza SSR.
 */
const DynamicPdfCanvasViewer = dynamic<PdfCanvasViewerProps>(
  async () => {
    const pdfjsLib = await import("pdfjs-dist");

    if (typeof window !== "undefined") {
      try {
        pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/build/pdf.worker.min.mjs",
          import.meta.url
        ).toString();
      } catch {
        pdfjsLib.GlobalWorkerOptions.workerSrc = "";
      }
    }

    return function PdfCanvasViewer({
      docCode,
      title,
      pdfData,
      initialPage,
      initialBookmarks,
      onProgressChange,
      onClose,
    }: PdfCanvasViewerProps) {
      const containerRef = useRef<HTMLDivElement | null>(null);
      const canvasRef = useRef<HTMLCanvasElement | null>(null);
      const pdfDocRef = useRef<PDFDocumentProxy | null>(null);
      const renderTaskRef = useRef<RenderTask | null>(null);
      const initialPageRef = useRef<number>(Math.max(1, initialPage));

      const [numPages, setNumPages] = useState<number>(0);
      const [currentPage, setCurrentPage] = useState<number>(
        Math.max(1, initialPage)
      );
      const [pageInput, setPageInput] = useState<string>(
        String(Math.max(1, initialPage))
      );
      const [scale, setScale] = useState<number>(1.15);
      const [bookmarks, setBookmarks] = useState<number[]>(initialBookmarks);
      const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
      const [loadingDoc, setLoadingDoc] = useState<boolean>(true);
      const [renderingPage, setRenderingPage] = useState<boolean>(false);
      const [renderError, setRenderError] = useState<string | null>(null);

      // Carrega o documento PDF a partir do buffer clonado (seguro em React StrictMode)
      useEffect(() => {
        let cancelled = false;
        let loadedDoc: PDFDocumentProxy | null = null;

        async function loadPdf() {
          setLoadingDoc(true);
          setRenderError(null);
          try {
            const bytesCopy = new Uint8Array(pdfData).slice();
            const loadingTask = pdfjsLib.getDocument({
              data: bytesCopy,
              useSystemFonts: true,
            });
            loadedDoc = await loadingTask.promise;
            if (cancelled) {
              await loadedDoc.destroy();
              return;
            }
            pdfDocRef.current = loadedDoc;
            setNumPages(loadedDoc.numPages);
            const clampedInitial = Math.min(
              Math.max(1, initialPageRef.current),
              loadedDoc.numPages
            );
            setCurrentPage(clampedInitial);
            setPageInput(String(clampedInitial));
            setLoadingDoc(false);
          } catch (err) {
            if (cancelled) return;
            const message =
              err instanceof Error
                ? err.message
                : "Não foi possível decodificar o arquivo PDF.";
            setRenderError(
              `Falha ao inicializar o leitor PDF.js para ${docCode}: ${message}`
            );
            setLoadingDoc(false);
          }
        }

        void loadPdf();

        return () => {
          cancelled = true;
          if (renderTaskRef.current) {
            try {
              renderTaskRef.current.cancel();
            } catch {
              // Ignora cancelamento tardio
            }
          }
          if (loadedDoc) {
            void loadedDoc.destroy();
          }
          pdfDocRef.current = null;
        };
      }, [docCode, pdfData]);

      // Renderiza a página atual no <canvas> com suporte a HiDPI
      useEffect(() => {
        const doc = pdfDocRef.current;
        const canvas = canvasRef.current;
        if (!doc || !canvas || loadingDoc || numPages === 0) return;

        let cancelled = false;

        async function renderCurrentPage() {
          if (!doc || !canvas) return;
          setRenderingPage(true);
          setRenderError(null);

          if (renderTaskRef.current) {
            try {
              renderTaskRef.current.cancel();
            } catch {
              // Ignora tarefa já concluída
            }
          }

          try {
            const page = await doc.getPage(currentPage);
            if (cancelled) return;

            const viewport = page.getViewport({ scale });
            const outputScale = Math.min(window.devicePixelRatio || 1, 2);
            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            canvas.width = Math.floor(viewport.width * outputScale);
            canvas.height = Math.floor(viewport.height * outputScale);
            canvas.style.width = `${Math.floor(viewport.width)}px`;
            canvas.style.height = `${Math.floor(viewport.height)}px`;

            const transform =
              outputScale !== 1
                ? [outputScale, 0, 0, outputScale, 0, 0]
                : undefined;

            const task = page.render({
              canvasContext: ctx,
              viewport,
              transform,
            });
            renderTaskRef.current = task;
            await task.promise;
            if (!cancelled) {
              setRenderingPage(false);
            }
          } catch (err) {
            if (cancelled) return;
            if (
              err &&
              typeof err === "object" &&
              "name" in err &&
              err.name === "RenderingCancelledException"
            ) {
              return;
            }
            setRenderError("Não foi possível renderizar esta página do PDF.");
            setRenderingPage(false);
          }
        }

        void renderCurrentPage();

        return () => {
          cancelled = true;
        };
      }, [currentPage, scale, loadingDoc, numPages]);

      // Salva automaticamente última página lida e marcadores
      useEffect(() => {
        if (numPages > 0 && !loadingDoc) {
          onProgressChange(currentPage, numPages, bookmarks);
        }
      }, [currentPage, numPages, bookmarks, loadingDoc, onProgressChange]);

      // Sincroniza estado de tela cheia
      useEffect(() => {
        const handleFsChange = () => {
          setIsFullscreen(Boolean(document.fullscreenElement));
        };
        document.addEventListener("fullscreenchange", handleFsChange);
        return () =>
          document.removeEventListener("fullscreenchange", handleFsChange);
      }, []);

      const goToPage = useCallback(
        (target: number) => {
          if (numPages <= 0) return;
          const clamped = Math.min(Math.max(1, target), numPages);
          setCurrentPage(clamped);
          setPageInput(String(clamped));
        },
        [numPages]
      );

      // Atalhos de teclado (← / →) fora de campos de texto
      useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
          const target = e.target as HTMLElement | null;
          if (
            target &&
            (target.tagName === "INPUT" ||
              target.tagName === "TEXTAREA" ||
              target.isContentEditable)
          ) {
            return;
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            goToPage(currentPage - 1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            goToPage(currentPage + 1);
          }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
      }, [currentPage, goToPage]);

      const handlePageFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const parsed = Number.parseInt(pageInput, 10);
        if (Number.isFinite(parsed)) {
          goToPage(parsed);
        } else {
          setPageInput(String(currentPage));
        }
      };

      const toggleBookmark = () => {
        setBookmarks((prev) => {
          if (prev.includes(currentPage)) {
            return prev.filter((p) => p !== currentPage);
          }
          return [...prev, currentPage].sort((a, b) => a - b);
        });
      };

      const toggleFullscreen = async () => {
        const el = containerRef.current;
        if (!el) return;
        try {
          if (!document.fullscreenElement) {
            await el.requestFullscreen();
          } else {
            await document.exitFullscreen();
          }
        } catch {
          // Navegador bloqueou tela cheia
        }
      };

      const isCurrentBookmarked = bookmarks.includes(currentPage);

      return (
        <div
          ref={containerRef}
          className="veritas-surface flex flex-col overflow-hidden rounded-2xl"
          style={{
            backgroundColor: isFullscreen
              ? "var(--color-background)"
              : "var(--color-surface)",
          }}
        >
          {/* Barra superior de ferramentas do leitor */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface)",
            }}
          >
            <div className="min-w-0">
              <p
                className="font-ceremonial text-[10px] tracking-[0.16em] uppercase"
                style={{ color: "var(--color-liturgical)" }}
              >
                Leitor Integrado · {docCode}
              </p>
              <p className="font-editorial truncate text-base font-semibold">
                {title}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Navegação de páginas */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1 || loadingDoc}
                  aria-label="Página anterior"
                  className="veritas-btn-secondary rounded-lg p-1.5 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                <form
                  onSubmit={handlePageFormSubmit}
                  className="flex items-center gap-1.5 text-xs"
                >
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, numPages)}
                    value={pageInput}
                    onChange={(e) => setPageInput(e.target.value)}
                    onBlur={() => {
                      const parsed = Number.parseInt(pageInput, 10);
                      if (Number.isFinite(parsed)) goToPage(parsed);
                      else setPageInput(String(currentPage));
                    }}
                    aria-label="Ir para página"
                    className="w-16 rounded-lg border px-2 py-1 text-center text-xs"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                      color: "var(--color-text)",
                    }}
                  />
                  <span style={{ color: "var(--color-text-muted)" }}>
                    / {numPages || "—"}
                  </span>
                </form>

                <button
                  type="button"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= numPages || loadingDoc}
                  aria-label="Próxima página"
                  className="veritas-btn-secondary rounded-lg p-1.5 disabled:opacity-40"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Controles de zoom */}
              <div
                className="flex items-center gap-1 border-l pl-2"
                style={{ borderColor: "var(--color-border)" }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setScale((s) =>
                      Math.max(MIN_ZOOM, Number((s - ZOOM_STEP).toFixed(2)))
                    )
                  }
                  disabled={scale <= MIN_ZOOM}
                  aria-label="Diminuir zoom"
                  className="veritas-btn-secondary rounded-lg p-1.5 disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setScale(1.15)}
                  title="Restaurar zoom padrão"
                  className="min-w-[48px] rounded-lg px-1.5 py-1 text-center text-xs font-medium"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {Math.round(scale * 100)}%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setScale((s) =>
                      Math.min(MAX_ZOOM, Number((s + ZOOM_STEP).toFixed(2)))
                    )
                  }
                  disabled={scale >= MAX_ZOOM}
                  aria-label="Aumentar zoom"
                  className="veritas-btn-secondary rounded-lg p-1.5 disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>

              {/* Marcador de página */}
              <button
                type="button"
                onClick={toggleBookmark}
                disabled={loadingDoc}
                aria-pressed={isCurrentBookmarked}
                title={
                  isCurrentBookmarked
                    ? "Remover marcador desta página"
                    : "Marcar esta página"
                }
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors"
                style={
                  isCurrentBookmarked
                    ? {
                        backgroundColor: "var(--color-liturgical-soft)",
                        borderColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical)",
                      }
                    : {
                        borderColor: "var(--color-border)",
                        color: "var(--color-text)",
                      }
                }
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isCurrentBookmarked ? "fill-current" : ""}`}
                />
                <span className="hidden sm:inline">
                  {isCurrentBookmarked ? "Marcada" : "Marcar pág."}
                </span>
              </button>

              {/* Tela cheia */}
              <button
                type="button"
                onClick={() => void toggleFullscreen()}
                aria-label={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
                title={isFullscreen ? "Sair da tela cheia" : "Tela cheia"}
                className="veritas-btn-secondary rounded-lg p-1.5"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-4 w-4" />
                ) : (
                  <Maximize2 className="h-4 w-4" />
                )}
              </button>

              {/* Fechar leitor */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar leitor integrado"
                className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
              >
                <X className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Fechar</span>
              </button>
            </div>
          </div>

          {/* Barra de marcadores salvos */}
          {bookmarks.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2 border-b px-4 py-2 text-xs"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
              }}
            >
              <span
                className="font-medium"
                style={{ color: "var(--color-text-muted)" }}
              >
                Marcadores:
              </span>
              {bookmarks.map((bm) => (
                <span
                  key={bm}
                  className="inline-flex items-center overflow-hidden rounded-full border text-[11px]"
                  style={{
                    borderColor:
                      bm === currentPage
                        ? "var(--color-liturgical)"
                        : "var(--color-border)",
                    backgroundColor:
                      bm === currentPage
                        ? "var(--color-liturgical-soft)"
                        : "var(--color-surface)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => goToPage(bm)}
                    className="px-2.5 py-0.5 font-medium"
                    style={{
                      color:
                        bm === currentPage
                          ? "var(--color-liturgical)"
                          : "var(--color-text)",
                    }}
                  >
                    Pág. {bm}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setBookmarks((prev) => prev.filter((p) => p !== bm))
                    }
                    aria-label={`Remover marcador da página ${bm}`}
                    className="px-1.5 py-0.5 opacity-60 hover:opacity-100"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Área de renderização do Canvas */}
          <div
            className="relative flex min-h-[540px] flex-1 items-start justify-center overflow-auto p-4 sm:p-6"
            style={{
              backgroundColor: "var(--color-surface-elevated)",
              maxHeight: isFullscreen ? "calc(100vh - 110px)" : "78vh",
            }}
          >
            {loadingDoc && (
              <div className="flex flex-col items-center justify-center gap-3 py-20 text-sm">
                <Loader2
                  className="h-6 w-6 animate-spin"
                  style={{ color: "var(--color-liturgical)" }}
                />
                <p style={{ color: "var(--color-text-muted)" }}>
                  Preparando páginas do documento…
                </p>
              </div>
            )}

            {renderError && (
              <div className="veritas-surface mx-auto my-12 max-w-lg rounded-xl p-6 text-center text-sm">
                <AlertCircle
                  className="mx-auto h-6 w-6"
                  style={{ color: "var(--color-liturgical)" }}
                />
                <p className="mt-2 font-medium">{renderError}</p>
              </div>
            )}

            {!loadingDoc && !renderError && (
              <div className="relative shadow-xl">
                {renderingPage && (
                  <div
                    className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{
                      backgroundColor: "var(--color-surface)",
                      color: "var(--color-text-muted)",
                      border: "1px solid var(--color-border)",
                    }}
                  >
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Renderizando…
                  </div>
                )}
                <canvas
                  ref={canvasRef}
                  className="block rounded-sm bg-white"
                  aria-label={`Página ${currentPage} de ${numPages} de ${title}`}
                />
              </div>
            )}
          </div>

          {/* Rodapé discreto */}
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-2 text-[11px]"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }}
          >
            <span>
              Progresso salvo automaticamente neste dispositivo · Use ← e → para
              mudar de página
            </span>
            <span>
              Página {currentPage} de {numPages || "—"}
            </span>
          </div>
        </div>
      );
    };
  },
  {
    ssr: false,
    loading: () => (
      <div className="veritas-surface flex items-center justify-center gap-3 rounded-2xl p-10 text-sm">
        <Loader2
          className="h-5 w-5 animate-spin"
          style={{ color: "var(--color-liturgical)" }}
        />
        <span style={{ color: "var(--color-text-muted)" }}>
          Carregando motor PDF.js sob demanda…
        </span>
      </div>
    ),
  }
);

type ReaderStatus =
  | { kind: "idle" }
  | { kind: "fetching" }
  | { kind: "restricted"; message: string }
  | { kind: "error"; message: string }
  | {
      kind: "ready";
      data: ArrayBuffer;
      startPage: number;
      startBookmarks: number[];
    };

export function PdfReaderClient({
  docCode,
  title,
  author,
  authorityTier,
  publisher,
  copyrightStatus,
  totalPagesHint,
  officialExternalLinks,
}: PdfReaderClientProps) {
  const { hydrated, readingProgress, saveReadingProgress } = useVeritas();
  const [status, setStatus] = useState<ReaderStatus>({ kind: "idle" });

  const savedRecord = hydrated ? readingProgress[docCode] : undefined;

  const handleProgressChange = useCallback(
    (currentPage: number, totalPages: number, bookmarks: number[]) => {
      saveReadingProgress(docCode, title, currentPage, totalPages, bookmarks);
    },
    [docCode, title, saveReadingProgress]
  );

  const handleOpenReader = async () => {
    setStatus({ kind: "fetching" });
    try {
      const response = await fetch(
        `/api/library/${encodeURIComponent(docCode)}/file`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      if (response.status === 403) {
        let serverMessage =
          "A leitura integral desta obra está protegida por direitos autorais neste ambiente público.";
        try {
          const json = (await response.json()) as { error?: string };
          if (json.error) serverMessage = json.error;
        } catch {
          // Mantém mensagem padrão
        }
        setStatus({ kind: "restricted", message: serverMessage });
        return;
      }

      if (!response.ok) {
        let serverMessage =
          "O arquivo PDF não pôde ser carregado neste momento.";
        try {
          const json = (await response.json()) as { error?: string };
          if (json.error) serverMessage = json.error;
        } catch {
          // Mantém mensagem padrão
        }
        setStatus({ kind: "error", message: serverMessage });
        return;
      }

      const buffer = await response.arrayBuffer();
      setStatus({
        kind: "ready",
        data: buffer,
        startPage: savedRecord?.currentPage ?? 1,
        startBookmarks: savedRecord?.bookmarks ? [...savedRecord.bookmarks] : [],
      });
    } catch {
      setStatus({
        kind: "error",
        message:
          "Falha de rede ao consultar o serviço de leitura sob demanda. Tente novamente.",
      });
    }
  };

  const defaultOfficialLinks = React.useMemo(() => {
    if (officialExternalLinks && officialExternalLinks.length > 0) {
      return officialExternalLinks;
    }
    const links: Array<{ label: string; url: string; note?: string }> = [];
    const lowerPub = publisher.toLowerCase();
    const lowerAuth = author.toLowerCase();
    const isMagisterial =
      authorityTier === "A" ||
      lowerPub.includes("vaticano") ||
      lowerPub.includes("santa sé") ||
      copyrightStatus.includes("magisterio");

    if (isMagisterial) {
      links.push({
        label: "Portal Oficial da Santa Sé (vatican.va)",
        url: "https://www.vatican.va/content/vatican/pt.html",
        note: "Acervo oficial de encíclicas, constituições conciliares e documentos do Magistério",
      });
      links.push({
        label: `Pesquisar "${title}" em vatican.va`,
        url: `https://www.vatican.va/content/vatican/pt/search.html?q=${encodeURIComponent(title)}`,
        note: "Busca direta nos documentos oficiais da Santa Sé",
      });
    }
    if (lowerPub.includes("cnbb") || lowerAuth.includes("cnbb")) {
      links.push({
        label: "Conferência Nacional dos Bispos do Brasil (cnbb.org.br)",
        url: "https://www.cnbb.org.br/",
        note: "Publicações e documentos oficiais da CNBB",
      });
    }
    return links;
  }, [officialExternalLinks, authorityTier, publisher, author, copyrightStatus, title]);

  if (status.kind === "ready") {
    return (
      <DynamicPdfCanvasViewer
        docCode={docCode}
        title={title}
        pdfData={status.data}
        initialPage={status.startPage}
        initialBookmarks={status.startBookmarks}
        onProgressChange={handleProgressChange}
        onClose={() => setStatus({ kind: "idle" })}
      />
    );
  }

  return (
    <section
      aria-label="Leitor Integrado sob Demanda"
      className="veritas-surface rounded-2xl p-6"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p
            className="font-ceremonial text-xs tracking-[0.18em] uppercase"
            style={{ color: "var(--color-liturgical)" }}
          >
            Leitura Sob Demanda
          </p>
          <h2 className="font-editorial text-2xl font-semibold">
            Leitor Integrado PDF.js
          </h2>
          <p
            className="max-w-2xl text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            Nenhum arquivo PDF é carregado automaticamente. O leitor só é
            inicializado quando você solicita a abertura e respeita estritamente
            as regras de direitos autorais do ambiente.
          </p>

          {savedRecord && (
            <p
              className="pt-1 text-xs font-medium"
              style={{ color: "var(--color-liturgical)" }}
            >
              Última leitura registrada: página {savedRecord.currentPage}
              {savedRecord.totalPages
                ? ` de ${savedRecord.totalPages}`
                : totalPagesHint
                  ? ` de ${totalPagesHint}`
                  : ""}
              {savedRecord.bookmarks.length > 0
                ? ` · ${savedRecord.bookmarks.length} ${savedRecord.bookmarks.length === 1 ? "marcador" : "marcadores"}`
                : ""}
            </p>
          )}
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={() => void handleOpenReader()}
            disabled={status.kind === "fetching"}
            className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium disabled:opacity-60"
          >
            {status.kind === "fetching" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verificando disponibilidade…
              </>
            ) : (
              <>
                <BookOpen className="h-4 w-4" />
                {savedRecord
                  ? `Abrir leitor integrado (pág. ${savedRecord.currentPage})`
                  : "Abrir leitor integrado"}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Estado 403: Proteção de Direitos Autorais no Ambiente Público/Vercel */}
      {status.kind === "restricted" && (
        <div
          className="mt-6 space-y-5 rounded-xl border p-5"
          style={{
            borderColor: "var(--color-liturgical-border)",
            backgroundColor: "var(--color-background)",
          }}
        >
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 rounded-lg p-2"
              style={{
                backgroundColor: "var(--color-liturgical-soft)",
                color: "var(--color-liturgical)",
              }}
            >
              <Lock className="h-4 w-4" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-editorial text-xl font-semibold">
                Leitura integral protegida neste ambiente público
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                {status.message} O Veritas mantém uma política rigorosa de
                integridade editorial e nunca disponibiliza publicamente textos
                integrais de obras protegidas ou sem licença explícita de
                redistribuição.
              </p>
            </div>
          </div>

          {defaultOfficialLinks.length > 0 && (
            <div
              className="space-y-2.5 border-t pt-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <p className="text-xs font-semibold tracking-wide uppercase">
                Consultar fontes oficiais externas
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {defaultOfficialLinks.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="veritas-surface group flex flex-col justify-between rounded-xl p-3.5 transition-colors hover:border-[var(--color-liturgical)]"
                  >
                    <span
                      className="inline-flex items-center gap-1.5 text-sm font-medium group-hover:underline"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {link.label}
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    </span>
                    {link.note && (
                      <span
                        className="mt-1 text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {link.note}
                      </span>
                    )}
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Instrução clara do Modo Pessoal Local */}
          <div
            className="space-y-2 rounded-xl border p-4 text-xs"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface)",
            }}
          >
            <p className="flex items-center gap-1.5 font-semibold">
              <Terminal
                className="h-3.5 w-3.5"
                style={{ color: "var(--color-liturgical)" }}
              />
              Modo Pessoal Local (acervo próprio)
            </p>
            <p
              className="leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Se você executa o Veritas localmente com o seu próprio acervo
              autorizado, habilite a leitura sob demanda no arquivo{" "}
              <code className="rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold" style={{ backgroundColor: "var(--color-surface-elevated)" }}>
                .env.local
              </code>{" "}
              e reinicie o servidor local:
            </p>
            <pre
              className="overflow-x-auto rounded-lg border px-3 py-2 font-mono text-[11px]"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
                color: "var(--color-text)",
              }}
            >
              VERITAS_LOCAL_LIBRARY_ENABLED=true
            </pre>
          </div>
        </div>
      )}

      {/* Estado de erro genérico / 404 */}
      {status.kind === "error" && (
        <div
          className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-sm"
          style={{
            borderColor: "var(--color-border)",
            backgroundColor: "var(--color-background)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <AlertCircle
              className="h-4 w-4 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <span>{status.message}</span>
          </div>
          <button
            type="button"
            onClick={() => void handleOpenReader()}
            className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Tentar novamente
          </button>
        </div>
      )}
    </section>
  );
}
