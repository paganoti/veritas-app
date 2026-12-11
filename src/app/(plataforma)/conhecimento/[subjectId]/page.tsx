import React from "react";
import { SaintAvatar } from "@/components/ui/user-avatar";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Crown,
  Layers,
  Network,
  ShieldCheck,
} from "lucide-react";
import {
  getAllSaints,
  getCatechisms,
  getKnowledgeBranches,
  getKnowledgeSubjectDetail,
} from "@/repositories/research-repository";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";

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

  // Catecismos relacionados (pelos doc_ids presentes nas fontes ou catecismos principais para Doutrina)
  const allCatechisms = getCatechisms().filter((c) => c.authority_tier !== "D");
  const sourceDocIds = new Set(
    detail.sources.filter((source) => source.authority_tier !== "D").map((source) => source.doc_id)
  );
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
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        <SaintAvatar saintId={saint.saint_id} size={36} />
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

    </div>
  );
}
