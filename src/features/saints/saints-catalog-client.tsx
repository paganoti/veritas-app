"use client";

import { SaintAvatar } from "@/components/ui/user-avatar";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowDownAZ,
  ArrowUpZA,
  BookOpen,
  Calendar,
  Crown,
  MapPin,
  Network,
  RotateCcw,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import type { SaintItem } from "@/types/veritas";
import { normalizeText } from "@/lib/utils";

export type EcclesiasticalBucket =
  | "canonizado"
  | "beato"
  | "veneravel"
  | "servo_de_deus"
  | "escritor_historico"
  | "culto_historico";

export interface EcclesiasticalBadgeMeta {
  bucket: EcclesiasticalBucket;
  shortLabel: string;
  filterLabel: string;
  canonicalNote: string;
  badgeStyle: React.CSSProperties;
}

export function classifyEcclesiasticalStatus(
  category: string
): EcclesiasticalBadgeMeta {
  const norm = normalizeText(category);

  if (norm.includes("nao canonizado") || norm.includes("escritor eclesiastico") || norm.includes("figura historica")) {
    return {
      bucket: "escritor_historico",
      shortLabel: "Não canonizado · Figura Histórica",
      filterLabel: "Escritores Eclesiásticos / Figuras Históricas",
      canonicalNote:
        "Autor antigo ou testemunha histórica relevante para o estudo da Igreja, mas não canonizado como santo.",
      badgeStyle: {
        backgroundColor: "#4B4453",
        color: "#FAF6EE",
        borderColor: "#36303D",
      },
    };
  }

  if (norm.includes("culto historico")) {
    return {
      bucket: "culto_historico",
      shortLabel: "Culto Histórico",
      filterLabel: "Culto Histórico (Nota Litúrgica)",
      canonicalNote:
        "Devoção histórica cuja memória foi retirada do Calendário Litúrgico Geral pela Santa Sé; exige leitura com nota histórica.",
      badgeStyle: {
        backgroundColor: "#7A4A1D",
        color: "#FAF6EE",
        borderColor: "#5C3613",
      },
    };
  }

  if (norm.startsWith("beato") || norm.startsWith("beata")) {
    return {
      bucket: "beato",
      shortLabel: "Beato(a)",
      filterLabel: "Beatos",
      canonicalNote:
        "Beatificado pela Igreja Católica (culto público autorizado em âmbito determinado; etapa anterior à canonização).",
      badgeStyle: {
        backgroundColor: "#263B54",
        color: "#FAF6EE",
        borderColor: "#1A2A3D",
      },
    };
  }

  if (norm.startsWith("veneravel")) {
    return {
      bucket: "veneravel",
      shortLabel: "Venerável",
      filterLabel: "Veneráveis",
      canonicalNote:
        "Teve as virtudes heroicas reconhecidas pela Santa Sé; ainda não foi beatificado nem canonizado.",
      badgeStyle: {
        backgroundColor: "#5A3825",
        color: "#FAF6EE",
        borderColor: "#3F2517",
      },
    };
  }

  if (norm.startsWith("servo de deus") || norm.startsWith("serva de deus")) {
    return {
      bucket: "servo_de_deus",
      shortLabel: "Servo(a) de Deus",
      filterLabel: "Servos de Deus",
      canonicalNote:
        "Causa de beatificação aberta; não possui culto litúrgico público nem decreto de virtudes heroicas.",
      badgeStyle: {
        backgroundColor: "#5D4B3C",
        color: "#FAF6EE",
        borderColor: "#43362B",
      },
    };
  }

  return {
    bucket: "canonizado",
    shortLabel: "Santo(a) Canonizado(a)",
    filterLabel: "Santos Canonizados",
    canonicalNote:
      "Reconhecido pela Igreja Católica com culto público universal (por canonização formal ou culto imemorial).",
    badgeStyle: {
      backgroundColor: "#502D39",
      color: "#FAF6EE",
      borderColor: "#3A1F28",
    },
  };
}

const BUCKET_ORDER: Array<{
  key: "all" | EcclesiasticalBucket;
  label: string;
}> = [
  { key: "all", label: "Todos" },
  { key: "canonizado", label: "Santos Canonizados" },
  { key: "beato", label: "Beatos" },
  { key: "veneravel", label: "Veneráveis" },
  { key: "servo_de_deus", label: "Servos de Deus" },
  {
    key: "escritor_historico",
    label: "Escritores Eclesiásticos / Figuras Históricas",
  },
  { key: "culto_historico", label: "Culto Histórico" },
];

function extractRegionTokens(region: string): string[] {
  return region
    .split("/")
    .map((part) => part.replace(/\([^)]*\)/g, "").trim())
    .map((part) => {
      if (normalizeText(part).includes("brasil")) return "Brasil";
      return part;
    })
    .filter(Boolean);
}

function classifyOrderFamily(order: string): string {
  const norm = normalizeText(order);
  if (norm === "nao aplicavel") return "Sem ordem religiosa / Não aplicável";
  if (norm.includes("bento") || norm.includes("cisterciense"))
    return "Beneditinos / Cistercienses";
  if (norm.includes("franciscan") || norm.includes("frades menores"))
    return "Franciscanos";
  if (norm.includes("capuchinh")) return "Capuchinhos";
  if (norm.includes("dominican") || norm.includes("pregadores"))
    return "Dominicanos";
  if (norm.includes("carmelita")) return "Carmelitas Descalços";
  if (norm.includes("companhia de jesus")) return "Companhia de Jesus (Jesuítas)";
  if (norm.includes("salesian")) return "Salesianos";
  if (norm.includes("redentorista")) return "Redentoristas";
  if (norm.includes("agostinho")) return "Agostinianos";
  if (norm.includes("passionista")) return "Passionistas";
  if (norm.includes("oratorio")) return "Oratorianos (São Filipe Néri)";
  if (norm.includes("visitacao")) return "Ordem da Visitação";
  if (norm.includes("filhas da caridade") || norm.includes("lazarista"))
    return "Vicentinos / Filhas da Caridade";
  if (norm.includes("monaquismo") || norm.includes("monge") || norm.includes("vida monastica"))
    return "Monaquismo Antigo";
  if (norm.includes("clero diocesano")) return "Clero Diocesano";
  if (norm.includes("leig")) return "Leigos";
  return "Outras Ordens e Congregações";
}

interface SaintsCatalogClientProps {
  saints: SaintItem[];
  saintOfTheDay: SaintItem | null;
  todayFormatted: string;
}

export function SaintsCatalogClient({
  saints,
  saintOfTheDay,
  todayFormatted,
}: SaintsCatalogClientProps) {
  const [query, setQuery] = useState("");
  const [selectedBucket, setSelectedBucket] = useState<
    "all" | EcclesiasticalBucket
  >("all");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState("all");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  // Contadores por categoria eclesiástica
  const bucketCounts = useMemo(() => {
    const counts: Record<string, number> = { all: saints.length };
    for (const s of saints) {
      const b = classifyEcclesiasticalStatus(s.ecclesiastical_category).bucket;
      counts[b] = (counts[b] ?? 0) + 1;
    }
    return counts;
  }, [saints]);

  // Facetas de região e ordem religiosa
  const regionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of saints) {
      for (const token of extractRegionTokens(s.region)) {
        set.add(token);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [saints]);

  const orderOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of saints) {
      set.add(classifyOrderFamily(s.religious_order));
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [saints]);

  const filteredSaints = useMemo(() => {
    const needle = normalizeText(query);

    const list = saints.filter((saint) => {
      const meta = classifyEcclesiasticalStatus(saint.ecclesiastical_category);
      if (selectedBucket !== "all" && meta.bucket !== selectedBucket) {
        return false;
      }
      if (selectedRegion !== "all") {
        const tokens = extractRegionTokens(saint.region);
        if (!tokens.includes(selectedRegion)) return false;
      }
      if (selectedOrder !== "all") {
        if (classifyOrderFamily(saint.religious_order) !== selectedOrder) {
          return false;
        }
      }
      if (needle) {
        const hay = normalizeText(
          `${saint.primary_name} ${saint.name_variants.join(" ")} ${saint.ecclesiastical_category} ${saint.region} ${saint.religious_order} ${saint.feast_day} ${saint.biography_summary}`
        );
        if (!hay.includes(needle)) return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      const cmp = a.primary_name.localeCompare(b.primary_name, "pt-BR");
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [saints, query, selectedBucket, selectedRegion, selectedOrder, sortDir]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    selectedBucket !== "all" ||
    selectedRegion !== "all" ||
    selectedOrder !== "all";

  const resetFilters = () => {
    setQuery("");
    setSelectedBucket("all");
    setSelectedRegion("all");
    setSelectedOrder("all");
    setSortDir("asc");
  };

  const focusMeta = saintOfTheDay
    ? classifyEcclesiasticalStatus(saintOfTheDay.ecclesiastical_category)
    : null;

  return (
    <div className="space-y-12">
      {/* Cabeçalho Editorial da Enciclopédia */}
      <section
        className="border-b pb-8"
        style={{ borderColor: "var(--color-hairline)" }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p
              className="veritas-eyebrow"
              style={{ color: "var(--color-liturgical)" }}
            >
              Enciclopédia Hagiográfica e Histórica
            </p>
            <h1 className="font-editorial mt-2 text-4xl font-normal tracking-tight sm:text-5xl">
              Santos da Igreja
            </h1>
            <p
              className="font-reading mt-3 text-[15px]"
              style={{ color: "var(--color-text-muted)" }}
            >
              Perfis verificados de Santos Canonizados, Doutores e Padres da
              Igreja, distinguindo com rigor canônico Beatos, Veneráveis, Servos
              de Deus e escritores eclesiásticos antigos não canonizados.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-6 text-xs"
            style={{ color: "var(--color-text-muted)" }}
          >
            <div>
              <p className="font-editorial text-2xl font-normal text-[var(--color-text)]">
                {saints.length}
              </p>
              <p className="text-[11px]">figuras catalogadas</p>
            </div>
            <div
              className="border-l pl-6"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <p className="font-editorial text-2xl font-normal text-[var(--color-text)]">
                {bucketCounts.canonizado ?? 0}
              </p>
              <p className="text-[11px]">santos canonizados</p>
            </div>
          </div>
        </div>
      </section>

      {/* Destaque Editorial: Santo em Foco */}
      {saintOfTheDay && focusMeta && (
        <section
          aria-label="Santo em Foco"
          className="border-l-2 pl-6 py-1"
          style={{ borderLeftColor: "var(--color-liturgical)" }}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  className="veritas-eyebrow inline-flex items-center gap-1.5"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  <Sparkles className="h-3 w-3" strokeWidth={1.5} />
                  Santo em Foco · {todayFormatted}
                </span>
                <span className="opacity-30">·</span>
                <span
                  className="text-[11px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {focusMeta.shortLabel}
                </span>
                {saintOfTheDay.feast_day !== "Não aplicável" && (
                  <>
                    <span className="opacity-30">·</span>
                    <span
                      className="inline-flex items-center gap-1 text-[11px]"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      <Calendar className="h-3 w-3" strokeWidth={1.5} />
                      Memória: {saintOfTheDay.feast_day}
                    </span>
                  </>
                )}
              </div>

              <h2 className="font-editorial flex items-center gap-3 text-3xl font-normal">
                <SaintAvatar saintId={saintOfTheDay.saint_id} size={56} />
                {saintOfTheDay.primary_name}
              </h2>

              {saintOfTheDay.name_variants.length > 0 && (
                <p
                  className="text-xs italic"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Também conhecido como: {saintOfTheDay.name_variants.join(" · ")}
                </p>
              )}

              <p
                className="max-w-3xl text-sm leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                {saintOfTheDay.biography_summary}
              </p>
            </div>

            <div className="shrink-0">
              <Link
                href={`/santos/${saintOfTheDay.saint_id}`}
                className="veritas-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-medium"
              >
                <Crown className="h-3.5 w-3.5" />
                Ler perfil completo
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Filtros por Categoria Eclesiástica, Busca, Região, Ordem e Ordenação */}
      <section className="veritas-surface space-y-4 rounded-2xl p-4 sm:p-5">
        {/* Abas de Categoria Eclesiástica */}
        <div
          role="group"
          aria-label="Filtrar por categoria eclesiástica"
          className="flex flex-wrap gap-2"
        >
          {BUCKET_ORDER.map(({ key, label }) => {
            const count = bucketCounts[key] ?? 0;
            if (key !== "all" && count === 0) return null;
            const active = selectedBucket === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelectedBucket(key)}
                aria-pressed={active}
                className="rounded-full px-3 py-1.5 text-xs font-medium transition-colors"
                style={
                  active
                    ? {
                        backgroundColor: "var(--color-liturgical)",
                        color: "var(--color-liturgical-on)",
                        border: "1px solid var(--color-liturgical)",
                      }
                    : {
                        backgroundColor: "var(--color-background)",
                        color: "var(--color-text-muted)",
                        border: "1px solid var(--color-border)",
                      }
                }
              >
                {label} ({count})
              </button>
            );
          })}
        </div>

        {/* Busca + Filtros de Região, Ordem Religiosa e Ordenação */}
        <div className="grid gap-3 md:grid-cols-12">
          <div
            className="flex items-center gap-2 rounded-xl border px-3 py-2 md:col-span-5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <Search
              className="h-4 w-4 shrink-0"
              style={{ color: "var(--color-text-muted)" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nome, título ou variação (ex.: Doutor Angélico, Frei Galvão)..."
              aria-label="Buscar santos por nome ou variações"
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>

          <select
            value={selectedRegion}
            onChange={(e) => setSelectedRegion(e.target.value)}
            aria-label="Filtrar por região"
            className="rounded-xl border px-3 py-2 text-xs md:col-span-3"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
              color: "var(--color-text)",
            }}
          >
            <option value="all">Todas as regiões</option>
            {regionOptions.map((reg) => (
              <option key={reg} value={reg}>
                {reg}
              </option>
            ))}
          </select>

          <select
            value={selectedOrder}
            onChange={(e) => setSelectedOrder(e.target.value)}
            aria-label="Filtrar por ordem religiosa"
            className="rounded-xl border px-3 py-2 text-xs md:col-span-3"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
              color: "var(--color-text)",
            }}
          >
            <option value="all">Todas as ordens / estados</option>
            {orderOptions.map((ord) => (
              <option key={ord} value={ord}>
                {ord}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
            aria-label={
              sortDir === "asc"
                ? "Ordenação alfabética A–Z (clique para inverter)"
                : "Ordenação alfabética Z–A (clique para inverter)"
            }
            className="veritas-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium md:col-span-1"
          >
            {sortDir === "asc" ? (
              <>
                <ArrowDownAZ className="h-4 w-4" />
                <span>A–Z</span>
              </>
            ) : (
              <>
                <ArrowUpZA className="h-4 w-4" />
                <span>Z–A</span>
              </>
            )}
          </button>
        </div>

        {/* Contagem e limpar */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ color: "var(--color-text-muted)" }}
        >
          <p>
            Exibindo{" "}
            <strong style={{ color: "var(--color-text)" }}>
              {filteredSaints.length}
            </strong>{" "}
            de {saints.length} perfis
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
              style={{ color: "var(--color-liturgical)" }}
            >
              <RotateCcw className="h-3 w-3" />
              Limpar filtros
            </button>
          )}
        </div>
      </section>

      {/* Grade de Perfis */}
      {filteredSaints.length === 0 ? (
        <div className="veritas-surface rounded-2xl p-10 text-center">
          <Crown
            className="mx-auto h-8 w-8 opacity-50"
            style={{ color: "var(--color-liturgical)" }}
          />
          <h2 className="font-editorial mt-3 text-2xl font-semibold">
            Nenhum perfil encontrado
          </h2>
          <p
            className="mx-auto mt-1.5 max-w-md text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            Nenhum santo ou figura histórica corresponde aos filtros atuais.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="veritas-btn-primary mt-5 rounded-xl px-4 py-2 text-xs font-medium"
          >
            Exibir todos os perfis
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredSaints.map((saint) => {
            const meta = classifyEcclesiasticalStatus(
              saint.ecclesiastical_category
            );
            const hasSpecialHistoricalNote =
              saint.miracles_and_historical_note.includes("ATENÇÃO") ||
              saint.miracles_and_historical_note.includes("NOTA HISTÓRICA") ||
              meta.bucket === "escritor_historico" ||
              meta.bucket === "culto_historico";

            return (
              <Link
                key={saint.saint_id}
                href={`/santos/${saint.saint_id}`}
                className="veritas-surface group flex flex-col justify-between rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--color-liturgical)]"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className="rounded border px-2 py-0.5 text-[10px] font-semibold tracking-wide"
                      style={meta.badgeStyle}
                    >
                      {meta.shortLabel}
                    </span>
                    {hasSpecialHistoricalNote && (
                      <span
                        title="Possui nota histórica ou canônica importante"
                        className="inline-flex items-center gap-1 text-[10px] font-medium"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        <AlertCircle className="h-3 w-3" />
                        Nota histórica
                      </span>
                    )}
                  </div>

                  <div>
                    <h2 className="font-editorial flex items-center gap-2 text-2xl font-semibold leading-snug group-hover:underline">
                      <SaintAvatar saintId={saint.saint_id} size={48} />
                      {saint.primary_name}
                    </h2>
                    {saint.name_variants.length > 0 && (
                      <p
                        className="mt-0.5 line-clamp-1 text-xs italic"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {saint.name_variants.join(" · ")}
                      </p>
                    )}
                  </div>

                  <p
                    className="text-[11px] font-medium"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {saint.ecclesiastical_category}
                  </p>

                  <p
                    className="line-clamp-3 text-sm leading-relaxed"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {saint.biography_summary}
                  </p>
                </div>

                <div
                  className="mt-4 space-y-2 border-t pt-3 text-xs"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  <div className="flex flex-wrap gap-x-3 gap-y-1">
                    {saint.feast_day !== "Não aplicável" && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 shrink-0" />
                        {saint.feast_day}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 shrink-0" />
                      {saint.region}
                    </span>
                  </div>

                  {saint.religious_order !== "Não aplicável" && (
                    <p className="flex items-center gap-1 truncate">
                      <Users className="h-3 w-3 shrink-0" />
                      <span className="truncate">{saint.religious_order}</span>
                    </p>
                  )}

                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3 w-3" />
                        {saint.related_docs.length}{" "}
                        {saint.related_docs.length === 1 ? "obra" : "obras"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Network className="h-3 w-3" />
                        {saint.related_subjects.length}{" "}
                        {saint.related_subjects.length === 1
                          ? "assunto"
                          : "assuntos"}
                      </span>
                    </div>
                    <span
                      className="font-medium"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      Perfil →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
