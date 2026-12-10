import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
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
  A: "Categoria A · Oficial",
  B: "Categoria B · Teológica / Histórica",
  C: "Categoria C · Formação",
  D: "Categoria D · Revisão Editorial",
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
    <section aria-label={heading} className="space-y-5">
      <div
        className="flex flex-wrap items-baseline justify-between gap-2 border-b pb-3"
        style={{ borderColor: "var(--color-hairline)" }}
      >
        <h3 className="font-editorial text-2xl font-normal">{heading}</h3>
        <span className="veritas-eyebrow">Rastreabilidade verificada</span>
      </div>

      <ul
        className="divide-y"
        style={{ borderColor: "var(--color-hairline)" }}
      >
        {references.map((ref, idx) => (
          <li
            key={`${ref.docId ?? ref.title}-${idx}`}
            className="py-4 first:pt-0"
            style={{ borderColor: "var(--color-hairline)" }}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                {ref.classification && (
                  <span
                    className="tracking-[0.12em] uppercase"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {ref.classification}
                  </span>
                )}
                {ref.authorityTier && (
                  <>
                    <span className="opacity-35">·</span>
                    <span style={{ color: "var(--color-text-muted)" }}>
                      {TIER_LABELS[ref.authorityTier]}
                    </span>
                  </>
                )}
              </div>

              {ref.docId && (
                <Link
                  href={`/biblioteca/${ref.docId}`}
                  className="veritas-editorial-link inline-flex items-center gap-1 text-[11px]"
                >
                  <span>Biblioteca ({ref.docId})</span>
                  <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
                </Link>
              )}
            </div>

            <p className="font-editorial mt-1.5 text-lg font-medium leading-snug">
              {ref.title}
            </p>

            <div
              className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              {ref.author && <span>{ref.author}</span>}
              {ref.edition && ref.edition !== "Desconhecido" && (
                <span>Ed. {ref.edition}</span>
              )}
              {ref.pages && ref.pages.length > 0 && (
                <span>pp. digitais {ref.pages.join(", ")}</span>
              )}
              {ref.printedPages && ref.printedPages.length > 0 && (
                <span>pp. impressas {ref.printedPages.join(", ")}</span>
              )}
              {ref.section && <span>{ref.section}</span>}
              {ref.consultationDate && (
                <span>Consulta: {ref.consultationDate}</span>
              )}
            </div>

            {ref.url && (
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="veritas-editorial-link mt-2 inline-flex items-center gap-1 text-xs"
              >
                <span>Consultar fonte oficial externa</span>
                <ArrowUpRight className="h-3 w-3" strokeWidth={1.5} />
              </a>
            )}
          </li>
        ))}
      </ul>

      {editorialNote && (
        <p
          className="text-xs leading-relaxed opacity-80"
          style={{ color: "var(--color-text-muted)" }}
        >
          {editorialNote}
        </p>
      )}
    </section>
  );
}
