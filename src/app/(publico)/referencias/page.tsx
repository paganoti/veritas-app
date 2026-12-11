import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink, Search } from "lucide-react";
import { filterReferences, getReferenceIndex } from "@/services/reference-index";
import { PublicDocument } from "@/components/landing/public-document";

export const metadata: Metadata = {
  title: "Referências",
  description: "Citações da pesquisa, documentos do acervo e fontes externas do Veritas.",
};

const PAGE_SIZE = 30;

const SECTIONS = [
  { id: "citacoes", label: "Citações da pesquisa" },
  { id: "documentos", label: "Documentos do acervo" },
  { id: "fontes", label: "Fontes externas" },
] as const;

type Section = (typeof SECTIONS)[number]["id"];

function externalUrl(value?: string) {
  return value && /^https?:\/\//i.test(value) ? value : undefined;
}

export default async function ReferencesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 160) : "";
  const section = SECTIONS.find((item) => item.id === params.tipo)?.id ?? "citacoes";
  const index = getReferenceIndex();
  const results = SECTIONS.map((item) => ({
    ...item,
    entries: filterReferences(index[item.id], query),
  }));
  const entries = results.find((item) => item.id === section)!.entries;
  const pageCount = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
  const requestedPage = typeof params.pagina === "string" ? Number(params.pagina) : 1;
  const page = Number.isSafeInteger(requestedPage) ? Math.min(Math.max(1, requestedPage), pageCount) : 1;
  const visibleEntries = entries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function href(type: Section, pageNumber = 1) {
    const next = new URLSearchParams({ tipo: type });
    if (query) next.set("q", query);
    if (pageNumber > 1) next.set("pagina", String(pageNumber));
    return `/referencias?${next}`;
  }

  return (
    <PublicDocument article>
    <div className="space-y-6">
      <header className="border-b border-[var(--color-hairline)] pb-6">
        <h1 className="font-editorial text-4xl leading-tight sm:text-5xl">Referências</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--color-text-muted)]">
          Consulte as citações da pesquisa, as fichas dos documentos e as fontes externas do Veritas.
        </p>
      </header>

      <form action="/referencias" role="search" aria-label="Buscar referências" className="space-y-2">
        <input type="hidden" name="tipo" value={section} />
        <label htmlFor="reference-query" className="block text-sm font-medium">
          Buscar por título, autor, assunto ou código
        </label>
        <div className="flex max-w-2xl gap-2">
          <input
            id="reference-query"
            name="q"
            key={query}
            type="search"
            defaultValue={query}
            maxLength={160}
            className="veritas-card min-h-11 min-w-0 flex-1 px-3 text-sm"
          />
          <button type="submit" className="veritas-btn-primary inline-flex items-center gap-2 px-4 text-sm">
            <Search className="h-4 w-4" aria-hidden="true" />
            Buscar
          </button>
        </div>
      </form>

      <nav aria-label="Tipos de referência" className="flex flex-wrap gap-2">
        {results.map((item) => (
          <Link
            key={item.id}
            href={href(item.id)}
            aria-current={section === item.id ? "page" : undefined}
            data-selected={section === item.id}
            className="veritas-option-btn inline-flex items-center gap-2 px-3 text-sm"
          >
            {item.label}
            <span className="tabular-nums text-[var(--color-text-muted)]">
              ({item.entries.length.toLocaleString("pt-BR")})
            </span>
          </Link>
        ))}
      </nav>

      {visibleEntries.length === 0 ? (
        <p role="status" className="veritas-card p-5 text-sm">
          Nenhum resultado nesta seção.
        </p>
      ) : (
        <ul aria-label="Resultados" className="divide-y divide-[var(--color-hairline)] border-y border-[var(--color-hairline)]">
          {visibleEntries.map((entry) => {
            const url = externalUrl(entry.url);
            const additional = [...new Set(entry.additionalUrls ?? [])]
              .filter((link) => link !== url && externalUrl(link));

            return (
              <li key={entry.id} className="space-y-1.5 py-4">
                <h2 className="font-editorial text-2xl leading-tight">
                  {entry.docId ? (
                    <Link
                      href={`/biblioteca/${entry.docId}${entry.page ? `?pagina=${entry.page}` : ""}`}
                      prefetch={false}
                      className="hover:text-[var(--color-liturgical)] hover:underline"
                    >
                      {entry.title}
                    </Link>
                  ) : url ? (
                    <a href={url} className="hover:text-[var(--color-liturgical)] hover:underline">
                      {entry.title} <ExternalLink className="inline h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : entry.title}
                </h2>
                {(entry.author || entry.detail || entry.docId) && (
                  <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {[entry.author, entry.detail, entry.docId].filter(Boolean).join(" · ")}
                  </p>
                )}
                {entry.context && <p className="text-sm leading-relaxed">{entry.context}</p>}
                {entry.locator && <p className="text-sm text-[var(--color-text-muted)]">{entry.locator}</p>}
                {(additional.length > 0 || (entry.docId && url)) && (
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                    {entry.docId && url && <a href={url} className="veritas-editorial-link">Abrir fonte online</a>}
                    {additional.map((link) => (
                      <a key={link} href={link} className="veritas-editorial-link break-all">
                        {link.replace(/^https?:\/\//i, "")}
                      </a>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {pageCount > 1 && (
        <nav aria-label="Paginação das referências" className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-3">
            {page > 1 && (
              <Link href={href(section, page - 1)} className="veritas-btn-secondary inline-flex min-h-11 items-center gap-2 px-3">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Anterior
              </Link>
            )}
            {page < pageCount && (
              <Link href={href(section, page + 1)} className="veritas-btn-secondary inline-flex min-h-11 items-center gap-2 px-3">
                Próxima <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
          <span className="tabular-nums text-[var(--color-text-muted)]">Página {page} de {pageCount}</span>
        </nav>
      )}
    </div>
    </PublicDocument>
  );
}
