"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  FileText,
  GitCompare,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { AuthorityTier, CatechismComparison } from "@/types/veritas";
import {
  BibliographicReferences,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";

export type CatechismMetaMap = Record<
  string,
  {
    catechism_id: string;
    doc_id: string;
    title: string;
    author: string;
    publisher: string;
    publication_date: string;
    page_count: number;
    authority_tier: AuthorityTier;
    nature_and_purpose: string;
  }
>;

const PEDAGOGICAL_CONTEXT: Record<string, string> = {
  "CAT-001":
    "Exposição orgânica universal pós-Vaticano II, com forte tessitura bíblica, patrística e litúrgica (1992/1997).",
  "CAT-002":
    "Síntese dialógica oficial em 598 perguntas e respostas promulgada por Bento XVI (2005).",
  "CAT-004":
    "Fórmulas breves e precisas em perguntas e respostas destinadas à memorização catequética (1905).",
  "CAT-003":
    "Exposição doutrinária e pastoral ampla dirigida aos párocos após o Concílio de Trento (1566).",
  "CAT-007":
    "Coletânea cronológica dos símbolos, cânones conciliares e definições dogmáticas numeradas (DS).",
};

export function CatechismCompareClient({
  comparisons,
  catechismMeta,
  initialTopicId,
}: {
  comparisons: CatechismComparison[];
  catechismMeta: CatechismMetaMap;
  initialTopicId?: string;
}) {
  const defaultTopicId = useMemo(() => {
    if (
      initialTopicId &&
      comparisons.some((c) => c.comparison_id === initialTopicId)
    ) {
      return initialTopicId;
    }
    return comparisons[0]?.comparison_id ?? "";
  }, [comparisons, initialTopicId]);

  const [selectedTopicId, setSelectedTopicId] = useState(defaultTopicId);

  const activeComparison =
    comparisons.find((c) => c.comparison_id === selectedTopicId) ??
    comparisons[0];

  // Todos os 5 catecismos presentes no tópico ativo
  const availableEntries = activeComparison?.entries ?? [];

  // Por padrão seleciona os 3 principais (CIC, São Pio X, Catecismo Romano) ou todos se preferir — vamos iniciar com CIC, Compêndio, São Pio X e Catecismo Romano (ou todos os 5? Iniciar com 3 dá uma leitura limpa e permite marcar os outros 2 com um clique!)
  const [selectedCatechismIds, setSelectedCatechismIds] = useState<string[]>(
    () => availableEntries.slice(0, 3).map((e) => e.catechism_id)
  );
  const [minWarning, setMinWarning] = useState(false);

  const toggleCatechism = (catechismId: string) => {
    setSelectedCatechismIds((prev) => {
      if (prev.includes(catechismId)) {
        if (prev.length <= 2) {
          setMinWarning(true);
          return prev;
        }
        setMinWarning(false);
        return prev.filter((id) => id !== catechismId);
      }
      setMinWarning(false);
      return [...prev, catechismId];
    });
  };

  const selectAllWorks = () => {
    setMinWarning(false);
    setSelectedCatechismIds(availableEntries.map((e) => e.catechism_id));
  };

  const visibleEntries = useMemo(() => {
    const picked = availableEntries.filter((e) =>
      selectedCatechismIds.includes(e.catechism_id)
    );
    return picked.length >= 2 ? picked : availableEntries.slice(0, 2);
  }, [availableEntries, selectedCatechismIds]);

  const bibReferences: ReferenceItemProps[] = useMemo(
    () =>
      visibleEntries.map((entry) => {
        const meta = catechismMeta[entry.catechism_id];
        const allPages = [
          entry.digital_page,
          ...(entry.additional_verified_pages ?? []),
        ];
        return {
          docId: entry.doc_id,
          title: meta?.title ?? entry.work_label,
          author: meta?.author,
          edition:
            meta && meta.publication_date !== "Desconhecido"
              ? meta.publication_date
              : undefined,
          pages: allPages,
          authorityTier: entry.authority_tier,
          classification: "Documento oficial",
        };
      }),
    [visibleEntries, catechismMeta]
  );

  if (!activeComparison) {
    return null;
  }

  return (
    <div className="space-y-8">
      {/* Navegação de retorno */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/catecismos"
          className="inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
          style={{ color: "var(--color-liturgical)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar à Central de Catecismos
        </Link>

        <Link
          href="/catecismos/365-dias"
          className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium"
        >
          Ver planos de leitura em 365 dias
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Cabeçalho Editorial */}
      <section className="veritas-surface rounded-2xl p-6 sm:p-8">
        <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
          <GitCompare className="h-3.5 w-3.5" />
          Hermenêutica da Continuidade Doutrinária
        </span>
        <h1 className="font-editorial mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          Comparação de Catecismos
        </h1>
        <p
          className="font-reading mt-2 max-w-3xl text-sm sm:text-base"
          style={{ color: "var(--color-text-muted)" }}
        >
          Examine como os grandes catecismos e o Enchiridion Denzinger expõem a
          mesma fé apostólica em diferentes épocas e contextos pedagógicos. As
          diferenças de forma e ênfase revelam desenvolvimento orgânico e
          riqueza pastoral — nunca contradições artificiais.
        </p>

        {/* Seletor de Assunto (10 tópicos reais) */}
        <div className="mt-6">
          <label
            htmlFor="topic-select"
            className="block text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--color-text-muted)" }}
          >
            1. Escolha o tema doutrinário ({comparisons.length} tópicos verificados)
          </label>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            {comparisons.map((cmp) => {
              const active = cmp.comparison_id === activeComparison.comparison_id;
              return (
                <button
                  key={cmp.comparison_id}
                  type="button"
                  onClick={() => setSelectedTopicId(cmp.comparison_id)}
                  aria-pressed={active}
                  className="rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--color-liturgical)",
                          borderColor: "var(--color-liturgical)",
                          color: "var(--color-liturgical-on)",
                        }
                      : {
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-background)",
                          color: "var(--color-text)",
                        }
                  }
                >
                  {cmp.topic}
                </button>
              );
            })}
          </div>
        </div>

        {/* Seletor de 2 ou mais Catecismos */}
        <div
          className="mt-6 border-t pt-5"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="text-xs font-semibold uppercase tracking-wide"
              style={{ color: "var(--color-text-muted)" }}
            >
              2. Selecione 2 ou mais obras para comparar lado a lado (
              {visibleEntries.length} selecionadas)
            </span>
            <button
              type="button"
              onClick={selectAllWorks}
              className="text-xs font-medium hover:underline"
              style={{ color: "var(--color-liturgical)" }}
            >
              Selecionar todas ({availableEntries.length})
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {availableEntries.map((entry) => {
              const checked = visibleEntries.some(
                (v) => v.catechism_id === entry.catechism_id
              );
              return (
                <button
                  key={entry.catechism_id}
                  type="button"
                  onClick={() => toggleCatechism(entry.catechism_id)}
                  aria-pressed={checked}
                  className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors"
                  style={
                    checked
                      ? {
                          backgroundColor: "var(--color-liturgical-soft)",
                          borderColor: "var(--color-liturgical)",
                          color: "var(--color-liturgical)",
                        }
                      : {
                          borderColor: "var(--color-border)",
                          backgroundColor: "var(--color-background)",
                          color: "var(--color-text-muted)",
                        }
                  }
                >
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded border"
                    style={
                      checked
                        ? {
                            backgroundColor: "var(--color-liturgical)",
                            borderColor: "var(--color-liturgical)",
                            color: "var(--color-liturgical-on)",
                          }
                        : { borderColor: "var(--color-border)" }
                    }
                  >
                    {checked && <Check className="h-3 w-3" />}
                  </span>
                  {entry.work_label}
                </button>
              );
            })}
          </div>

          {minWarning && (
            <p
              role="status"
              className="mt-2 text-xs font-medium"
              style={{ color: "var(--color-liturgical)" }}
            >
              Mantenha pelo menos 2 obras selecionadas para o estudo comparado.
            </p>
          )}
        </div>
      </section>

      {/* Nota de Continuidade Doutrinária em Destaque */}
      <section
        aria-label="Nota de continuidade doutrinária"
        className="rounded-2xl border p-6"
        style={{
          borderColor: "var(--color-liturgical-border)",
          backgroundColor: "var(--color-liturgical-soft)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide"
            style={{ color: "var(--color-liturgical)" }}
          >
            <Sparkles className="h-4 w-4" />
            Nota de Continuidade Doutrinária
          </span>
          <span
            className="inline-flex items-center gap-1 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {activeComparison.comparison_id} · Verificado no acervo
          </span>
        </div>

        <h2 className="font-editorial mt-2 text-2xl font-semibold">
          {activeComparison.topic}
        </h2>
        <p className="font-reading mt-2">
          {activeComparison.doctrinal_continuity_note}
        </p>
      </section>

      {/* Grade Comparativa Lado a Lado */}
      <section
        aria-label="Catecismos comparados lado a lado"
        className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
      >
        {visibleEntries.map((entry) => {
          const meta = catechismMeta[entry.catechism_id];
          const allPages = [
            entry.digital_page,
            ...(entry.additional_verified_pages ?? []),
          ];
          const pedNote = PEDAGOGICAL_CONTEXT[entry.catechism_id];

          return (
            <article
              key={entry.catechism_id}
              className="veritas-surface flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                    Categoria {entry.authority_tier} · Normativa
                  </span>
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {entry.doc_id}
                  </span>
                </div>

                <h3 className="font-editorial mt-3 text-xl font-semibold leading-snug">
                  {entry.work_label}
                </h3>
                {meta && (
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {meta.author}
                    {meta.publication_date !== "Desconhecido"
                      ? ` · ${meta.publication_date}`
                      : ""}
                  </p>
                )}

                {/* Natureza e finalidade da obra */}
                <div
                  className="mt-4 rounded-xl border p-3.5 text-xs leading-relaxed"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <p className="font-semibold">Natureza e contexto pedagógico</p>
                  <p
                    className="mt-1"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {pedNote ?? meta?.nature_and_purpose}
                  </p>
                </div>

                {/* Páginas digitais verificadas */}
                <div className="mt-4">
                  <p
                    className="text-xs font-semibold uppercase tracking-wide"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Páginas verificadas sobre este tema
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {allPages.map((pg, idx) => (
                      <Link
                        key={`${pg}-${idx}`}
                        href={`/biblioteca/${entry.doc_id}?pagina=${pg}`}
                        className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold tabular-nums transition-colors hover:border-[var(--color-liturgical)]"
                        style={{
                          borderColor:
                            idx === 0
                              ? "var(--color-liturgical)"
                              : "var(--color-border)",
                          backgroundColor:
                            idx === 0
                              ? "var(--color-liturgical-soft)"
                              : "var(--color-background)",
                          color:
                            idx === 0
                              ? "var(--color-liturgical)"
                              : "var(--color-text)",
                        }}
                      >
                        <FileText className="h-3 w-3" />
                        p. {pg}
                        {idx === 0 ? " (principal)" : ""}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5"
                style={{ borderColor: "var(--color-border)" }}
              >
                <Link
                  href={`/catecismos/${entry.catechism_id}`}
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Estrutura da obra
                </Link>
                <Link
                  href={`/biblioteca/${entry.doc_id}?pagina=${entry.digital_page}`}
                  className="veritas-btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                >
                  Abrir p. {entry.digital_page}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </article>
          );
        })}
      </section>

      {/* Nota Metodológica */}
      <div
        className="flex items-start gap-3 rounded-xl border p-4 text-xs"
        style={{
          borderColor: "var(--color-border)",
          backgroundColor: "var(--color-surface)",
          color: "var(--color-text-muted)",
        }}
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0"
          style={{ color: "var(--color-liturgical)" }}
        />
        <p className="leading-relaxed">
          <strong style={{ color: "var(--color-text)" }}>
            Critério editorial Veritas:
          </strong>{" "}
          cada catecismo responde às necessidades pastorais de seu tempo sem
          alterar o depósito da fé. O estudo comparado ajuda a reconhecer como o
          Catecismo da Igreja Católica (1992) e seu Compêndio (2005) conservam e
          aprofundam a mesma doutrina ensinada em Trento (1566), por São Pio X
          (1905) e nas definições reunidas no Denzinger-Hünermann.
        </p>
      </div>

      {/* Referências Bibliográficas */}
      <BibliographicReferences
        heading="Fontes Comparadas neste Tópico"
        references={bibReferences}
      />
    </div>
  );
}
