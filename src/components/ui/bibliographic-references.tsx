import React from "react";
import Link from "next/link";
import { BookMarked, ExternalLink, ShieldCheck } from "lucide-react";
import type { AuthorityTier } from "@/types/veritas";

export type ContentClassificationBadge =
  | "Documento oficial"
  | "Texto bíblico"
  | "Ensinamento de santo"
  | "Estudo teológico"
  | "Contextualização histórica"
  | "Reflexão editorial"
  | "Tradição devocional";

export interface ReferenceItemProps {
  docId?: string;
  title: string;
  author?: string;
  edition?: string;
  pages?: number[];
  printedPages?: string[];
  section?: string;
  authorityTier?: AuthorityTier;
  classification?: ContentClassificationBadge;
  url?: string | null;
  consultationDate?: string;
  verificationStatus?: string;
}

const TIER_LABELS: Record<AuthorityTier, string> = {
  A: "Categoria A · Oficial / Normativa",
  B: "Categoria B · Teológica / Histórica",
  C: "Categoria C · Formação / Espiritualidade",
  D: "Categoria D · Revisão Editorial Obrigatória",
};

export function BibliographicReferences({
  heading = "Referências Bibliográficas e Rastreabilidade",
  references,
  editorialNote,
}: {
  heading?: string;
  references: ReferenceItemProps[];
  editorialNote?: string;
}) {
  if (references.length === 0) return null;

  return (
    <section
      aria-label={heading}
      className="veritas-surface rounded-xl p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-editorial flex items-center gap-2 text-lg font-semibold">
          <BookMarked
            className="h-4 w-4"
            style={{ color: "var(--color-liturgical)" }}
          />
          {heading}
        </h3>
        <span
          className="inline-flex items-center gap-1 text-xs"
          style={{ color: "var(--color-text-muted)" }}
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Rastreabilidade verificada
        </span>
      </div>

      <ul className="mt-4 space-y-3">
        {references.map((ref, idx) => (
          <li
            key={`${ref.docId ?? ref.title}-${idx}`}
            className="rounded-lg border p-3.5 text-sm"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <div className="flex flex-wrap items-center gap-2">
              {ref.classification && (
                <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                  {ref.classification}
                </span>
              )}
              {ref.authorityTier && (
                <span
                  className="rounded border px-2 py-0.5 text-[11px]"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {TIER_LABELS[ref.authorityTier]}
                </span>
              )}
              {ref.docId && (
                <Link
                  href={`/biblioteca/${ref.docId}`}
                  className="ml-auto text-xs font-medium underline hover:opacity-80"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Ver na Biblioteca ({ref.docId})
                </Link>
              )}
            </div>

            <p className="mt-1.5 font-medium">{ref.title}</p>

            <div
              className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              {ref.author && <span>Autor: {ref.author}</span>}
              {ref.edition && ref.edition !== "Desconhecido" && (
                <span>Edição: {ref.edition}</span>
              )}
              {ref.pages && ref.pages.length > 0 && (
                <span>Páginas digitais: {ref.pages.join(", ")}</span>
              )}
              {ref.printedPages && ref.printedPages.length > 0 && (
                <span>Páginas impressas: {ref.printedPages.join(", ")}</span>
              )}
              {ref.section && <span>Seção: {ref.section}</span>}
              {ref.consultationDate && (
                <span>Consulta: {ref.consultationDate}</span>
              )}
            </div>

            {ref.url && (
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex items-center gap-1 text-xs underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                Consultar fonte oficial externa
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </li>
        ))}
      </ul>

      {editorialNote && (
        <p
          className="mt-3 text-xs leading-relaxed"
          style={{ color: "var(--color-text-muted)" }}
        >
          {editorialNote}
        </p>
      )}
    </section>
  );
}
