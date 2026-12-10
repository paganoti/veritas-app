import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Crown,
  FileText,
  Layers,
  Network,
  ShieldCheck,
} from "lucide-react";
import {
  getAllSaints,
  getCatechisms,
  getKnowledgeBranches,
  getKnowledgeSubjectDetail,
  getReferencesForEntity,
} from "@/repositories/research-repository";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";

const TIER_DESCRIPTION: Record<string, { label: string; desc: string }> = {
  A: {
    label: "Categoria A",
    desc: "Magistério, Escritura, Catecismos e Liturgia oficial",
  },
  B: {
    label: "Categoria B",
    desc: "Padres, Doutores, Teólogos clássicos e História",
  },
  C: {
    label: "Categoria C",
    desc: "Formação católica, apologética e espiritualidade",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}): Promise<Metadata> {
  const { subjectId } = await params;
  const detail = getKnowledgeSubjectDetail(subjectId);
  if (!detail) {
    return { title: "Assunto não encontrado — Veritas" };
  }
  return {
    title: `${detail.name} · ${detail.branch_name} — Veritas`,
    description: `Dossiê temático sobre ${detail.name} com ${detail.documents_count} obras verificadas, distribuição de autoridade, catecismos e santos relacionados.`,
  };
}

export default async function ConhecimentoSubjectPage({
  params,
}: {
  params: Promise<{ subjectId: string }>;
}) {
  const { subjectId } = await params;
  const detail = getKnowledgeSubjectDetail(subjectId);
  if (!detail) {
    notFound();
  }

  const branches = getKnowledgeBranches();
  const currentBranch = branches.find((b) => b.branch_id === detail.branch_id);
  const complementarySubjects = (currentBranch?.subjects ?? []).filter(
    (s) => s.subject_id !== detail.subject_id
  );

  // Separa obras normativas/formação (A/B/C) de obras Categoria D (exibidas com ressalva explícita)
  const verifiedSources = detail.sources
    .filter((s) => s.authority_tier !== "D")
    .map((s) => ({
      doc_id: s.doc_id,
      title: s.title,
      author: s.author,
      authority_tier: s.authority_tier,
      verified_digital_pages: s.verified_digital_pages ?? [],
    }));

  const tierDSources = detail.sources
    .filter((s) => s.authority_tier === "D")
    .map((s) => ({
      doc_id: s.doc_id,
      title: s.title,
      author: s.author,
      authority_tier: s.authority_tier,
      verified_digital_pages: s.verified_digital_pages ?? [],
    }));

  // Catecismos relacionados (pelos doc_ids presentes nas fontes ou catecismos principais para Doutrina)
  const allCatechisms = getCatechisms().filter((c) => c.authority_tier !== "D");
  const sourceDocIds = new Set(verifiedSources.map((s) => s.doc_id));
  let relatedCatechisms = allCatechisms.filter((c) =>
    sourceDocIds.has(c.doc_id)
  );
  if (relatedCatechisms.length === 0 && detail.branch_id === "RAMO-01") {
    relatedCatechisms = allCatechisms.slice(0, 4);
  }

  // Santos relacionados pelo subject_id ou por documentos compartilhados
  const allSaints = getAllSaints();
  const directSaints = allSaints.filter((saint) =>
    saint.related_subjects.includes(detail.subject_id)
  );
  const docMatchedSaints =
    directSaints.length >= 3
      ? []
      : allSaints.filter(
          (saint) =>
            !directSaints.some((d) => d.saint_id === saint.saint_id) &&
            saint.related_docs.some((docId) => sourceDocIds.has(docId))
        );
  const relatedSaints = [...directSaints, ...docMatchedSaints].slice(0, 8);

  // Referências bibliográficas rastreáveis
  const entityRefs = getReferencesForEntity(detail.subject_id);
  const bibReferences: ReferenceItemProps[] = [
    ...entityRefs.map((r) => ({
      docId: r.doc_id,
      title: r.title,
      author: r.author,
      edition: r.edition,
      pages: r.digital_page ? [r.digital_page] : undefined,
      printedPages: r.printed_page ? [r.printed_page] : undefined,
      section: r.section,
      url: r.url,
      consultationDate: r.consultation_date,
      classification: "Documento oficial" as const,
    })),
    ...verifiedSources.slice(0, 8).map((s) => ({
      docId: s.doc_id,
      title: s.title,
      author: s.author,
      pages: s.verified_digital_pages.slice(0, 8),
      authorityTier: s.authority_tier,
      classification: (s.authority_tier === "A"
        ? "Documento oficial"
        : s.authority_tier === "B"
          ? "Estudo teológico"
          : "Contextualização histórica") as ReferenceItemProps["classification"],
    })),
  ];

  const tierACount = detail.authority_distribution.A ?? 0;
  const tierBCount = detail.authority_distribution.B ?? 0;
  const tierCCount = detail.authority_distribution.C ?? 0;
  const totalABC = Math.max(1, tierACount + tierBCount + tierCCount);

  return (
    <div className="space-y-8">
      {/* Navegação de retorno */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/conhecimento"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: "var(--color-liturgical)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar à Árvore do Conhecimento
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <FavoriteButton
            entityType="subject"
            entityCode={detail.subject_id}
            title={detail.name}
            href={`/conhecimento/${detail.subject_id}`}
            subtitle={detail.branch_name}
          />
          <CompletionToggleButton
            completionKey={`subject:${detail.subject_id}`}
            labelPending="Marcar assunto estudado"
            labelDone="Assunto estudado"
          />
        </div>
      </div>

      {/* Cabeçalho do Assunto */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium">
            <Network className="h-3.5 w-3.5" />
            {detail.branch_name}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 capitalize"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Cobertura {detail.coverage_assessment}
          </span>
          <span style={{ color: "var(--color-text-muted)" }}>
            {detail.documents_count} obras indexadas
          </span>
        </div>

        <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {detail.name}
        </h1>

        {/* Palavras-chave */}
        <div className="mt-4 flex flex-wrap gap-2">
          {detail.keywords.map((kw) => (
            <span
              key={kw}
              className="rounded-lg border px-2.5 py-1 text-xs"
              style={{
                borderColor: "var(--color-border)",
                backgroundColor: "var(--color-background)",
                color: "var(--color-text-muted)",
              }}
            >
              #{kw}
            </span>
          ))}
        </div>

        {/* Distribuição de Autoridade A / B / C */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {(["A", "B", "C"] as const).map((tier) => {
            const count = detail.authority_distribution[tier] ?? 0;
            const pct = Math.round((count / totalABC) * 100);
            const info = TIER_DESCRIPTION[tier];
            return (
              <div
                key={tier}
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{info.label}</span>
                  <span
                    className="text-lg font-bold tabular-nums"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {count}
                  </span>
                </div>
                <p
                  className="mt-1 text-[11px] leading-snug"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {info.desc}
                </p>
                <div
                  className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: "var(--color-surface-elevated)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${pct}%`,
                      backgroundColor: "var(--color-liturgical)",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Documentos Verificados com Páginas Digitais */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="font-editorial flex items-center gap-2 text-2xl font-semibold">
              <FileText
                className="h-5 w-5"
                style={{ color: "var(--color-liturgical)" }}
              />
              Documentos Verificados ({verifiedSources.length})
            </h2>
            <p
              className="text-xs sm:text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Obras do acervo com páginas digitais verificadas por extração
              textual. Clique para abrir na Biblioteca Católica.
            </p>
          </div>
          {detail.branch_id === "RAMO-01" && (
            <Link
              href="/catecismos"
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Ir à Central de Catecismos
            </Link>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {verifiedSources.map((src) => (
            <article
              key={src.doc_id}
              className="veritas-surface flex flex-col justify-between rounded-xl p-4"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                    Categoria {src.authority_tier}
                  </span>
                  <span
                    className="text-[11px] font-mono"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {src.doc_id}
                  </span>
                </div>

                <h3 className="font-editorial mt-2 text-lg font-semibold leading-snug">
                  <Link
                    href={`/biblioteca/${src.doc_id}`}
                    className="hover:underline"
                  >
                    {src.title}
                  </Link>
                </h3>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Autor: {src.author}
                </p>

                {src.verified_digital_pages.length > 0 && (
                  <div className="mt-3">
                    <span
                      className="text-[11px] font-medium"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      Páginas digitais verificadas:
                    </span>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {src.verified_digital_pages.slice(0, 8).map((page) => (
                        <Link
                          key={page}
                          href={`/biblioteca/${src.doc_id}?pagina=${page}`}
                          className="rounded border px-2 py-0.5 text-[11px] font-medium tabular-nums transition-colors hover:border-[var(--color-liturgical)]"
                          style={{
                            borderColor: "var(--color-border)",
                            backgroundColor: "var(--color-background)",
                            color: "var(--color-text)",
                          }}
                        >
                          p. {page}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div
                className="mt-4 border-t pt-3"
                style={{ borderColor: "var(--color-border)" }}
              >
                <Link
                  href={`/biblioteca/${src.doc_id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Abrir ficha completa na Biblioteca
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        {/* Ressalva para itens Categoria D, quando presentes */}
        {tierDSources.length > 0 && (
          <div
            className="rounded-xl border p-4 text-xs"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-surface-elevated)",
            }}
          >
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="h-4 w-4" />
              Registro Documental com Ressalva Editorial (Categoria D)
            </div>
            <p className="mt-1" style={{ color: "var(--color-text-muted)" }}>
              Existem {tierDSources.length} obra(s) de Categoria D catalogadas
              para fins de pesquisa histórica crítica, não utilizadas como fonte
              normativa da Igreja:{" "}
              {tierDSources.map((d, idx) => (
                <React.Fragment key={d.doc_id}>
                  {idx > 0 ? "; " : ""}
                  <Link
                    href={`/biblioteca/${d.doc_id}`}
                    className="underline"
                    style={{ color: "var(--color-text)" }}
                  >
                    {d.title} ({d.doc_id})
                  </Link>
                </React.Fragment>
              ))}
              .
            </p>
          </div>
        )}
      </section>

      {/* Catecismos e Santos Relacionados */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Catecismos Relacionados */}
        <section className="veritas-surface rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
              <BookOpen
                className="h-5 w-5"
                style={{ color: "var(--color-liturgical)" }}
              />
              Catecismos Relacionados
            </h2>
            <Link
              href="/catecismos/comparar"
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--color-liturgical)" }}
            >
              Comparar catecismos
            </Link>
          </div>

          {relatedCatechisms.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {relatedCatechisms.slice(0, 6).map((cat) => (
                <li key={cat.catechism_id}>
                  <Link
                    href={`/catecismos/${cat.catechism_id}`}
                    className="flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors hover:border-[var(--color-liturgical)]"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <div>
                      <p className="text-sm font-semibold">{cat.title}</p>
                      <p
                        className="mt-0.5 text-xs"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {cat.author} · {cat.page_count} pp.
                      </p>
                    </div>
                    <span className="veritas-liturgical-badge shrink-0 rounded px-2 py-0.5 text-[11px] font-medium">
                      Cat. {cat.authority_tier}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p
              className="mt-3 text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Consulte a{" "}
              <Link
                href="/catecismos"
                className="underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                Central de Catecismos
              </Link>{" "}
              para aprofundar a síntese doutrinária relacionada a este tema.
            </p>
          )}
        </section>

        {/* Santos Relacionados */}
        <section className="veritas-surface rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
              <Crown
                className="h-5 w-5"
                style={{ color: "var(--color-liturgical)" }}
              />
              Santos e Testemunhas Relacionados
            </h2>
            <Link
              href="/santos"
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--color-liturgical)" }}
            >
              Ver todos os santos
            </Link>
          </div>

          {relatedSaints.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {relatedSaints.map((saint) => (
                <li key={saint.saint_id}>
                  <Link
                    href={`/santos/${saint.saint_id}`}
                    className="flex items-start justify-between gap-3 rounded-xl border p-3 transition-colors hover:border-[var(--color-liturgical)]"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                    }}
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {saint.primary_name}
                      </p>
                      <p
                        className="mt-0.5 text-xs line-clamp-2"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {saint.biography_summary}
                      </p>
                    </div>
                    <span
                      className="shrink-0 text-[11px] font-medium"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {saint.feast_day}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p
              className="mt-3 text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Nenhum santo diretamente vinculado nos metadados deste assunto;
              explore o{" "}
              <Link
                href="/santos"
                className="underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                catálogo de Santos
              </Link>{" "}
              para encontrar testemunhos correlatos.
            </p>
          )}
        </section>
      </div>

      {/* Assuntos Complementares do Mesmo Ramo */}
      {complementarySubjects.length > 0 && (
        <section className="veritas-surface rounded-2xl p-5 sm:p-6">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
            <Layers
              className="h-5 w-5"
              style={{ color: "var(--color-liturgical)" }}
            />
            Assuntos Complementares em {detail.branch_name}
          </h2>
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {complementarySubjects.map((sub) => (
              <Link
                key={sub.subject_id}
                href={`/conhecimento/${sub.subject_id}`}
                className="flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-sm font-medium transition-colors hover:border-[var(--color-liturgical)]"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span className="truncate">{sub.name}</span>
                <ArrowRight
                  className="h-4 w-4 shrink-0"
                  style={{ color: "var(--color-liturgical)" }}
                />
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Referências Bibliográficas */}
      <BibliographicReferences
        references={bibReferences}
        editorialNote="Todas as páginas digitais indicadas foram verificadas no acervo indexado do Projeto Veritas. Obras da Categoria D são mantidas separadas e nunca empregadas como norma doutrinária."
      />
    </div>
  );
}
