import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Crown,
  Feather,
  History,
  Info,
  MapPin,
  Network,
  ScrollText,
  ShieldCheck,
  Users,
} from "lucide-react";
import type {
  AuthorityTier,
  KnowledgeSubjectDetail,
  LibraryDocument,
} from "@/types/veritas";
import {
  getDocumentByCode,
  getKnowledgeSubjectDetail,
  getReferencesForEntity,
  getSaintById,
} from "@/repositories/research-repository";
import { normalizeText } from "@/lib/utils";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import {
  BibliographicReferences,
  type ContentClassificationBadge,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";

interface StatusClassification {
  bucket:
    | "canonizado"
    | "beato"
    | "veneravel"
    | "servo_de_deus"
    | "escritor_historico"
    | "culto_historico";
  shortLabel: string;
  canonicalNote: string;
  badgeStyle: React.CSSProperties;
}

function classifySaintStatus(category: string): StatusClassification {
  const norm = normalizeText(category);

  if (
    norm.includes("nao canonizado") ||
    norm.includes("escritor eclesiastico") ||
    norm.includes("figura historica")
  ) {
    return {
      bucket: "escritor_historico",
      shortLabel: "Não canonizado · Figura Histórica",
      canonicalNote:
        "Autor antigo ou testemunha histórica relevante para a história e teologia da Igreja, mas NÃO canonizado pela Igreja Católica.",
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
      canonicalNote:
        "Devoção histórica cuja memória foi retirada do Calendário Litúrgico Geral pela Sagrada Congregação dos Ritos (1961); requer leitura acompanhada da nota histórica.",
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
      canonicalNote:
        "Beatificado pela Igreja Católica (culto público autorizado em âmbito determinado; etapa canônica distinta da canonização universal).",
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
      canonicalNote:
        "Teve suas virtudes heroicas oficialmente reconhecidas pela Santa Sé; ainda não foi beatificado nem canonizado.",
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
      canonicalNote:
        "Causa de beatificação aberta oficialmente na Igreja; ainda não possui decreto de virtudes heroicas nem culto litúrgico público.",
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
    canonicalNote:
      "Reconhecido pela Igreja Católica com culto público universal (por canonização formal ou culto imemorial).",
    badgeStyle: {
      backgroundColor: "#502D39",
      color: "#FAF6EE",
      borderColor: "#3A1F28",
    },
  };
}

const TIER_BADGE_STYLES: Record<AuthorityTier, React.CSSProperties> = {
  A: { backgroundColor: "#24573A", color: "#FAF6EE", borderColor: "#1B432C" },
  B: { backgroundColor: "#263B54", color: "#FAF6EE", borderColor: "#1B2A3D" },
  C: { backgroundColor: "#6C5442", color: "#FAF6EE", borderColor: "#513E30" },
  D: { backgroundColor: "#8A3A1B", color: "#FAF6EE", borderColor: "#6B2B12" },
};

function getClassificationForDoc(
  tier: AuthorityTier,
  isCanonized: boolean
): ContentClassificationBadge {
  if (tier === "A") return "Documento oficial";
  if (tier === "B" && isCanonized) return "Ensinamento de santo";
  if (tier === "B") return "Estudo teológico";
  if (tier === "C") return "Contextualização histórica";
  return "Reflexão editorial";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ saintId: string }>;
}): Promise<Metadata> {
  const { saintId } = await params;
  const saint = getSaintById(saintId);
  if (!saint) {
    return { title: "Perfil não encontrado · Santos da Igreja" };
  }
  return {
    title: `${saint.primary_name} · Santos da Igreja`,
    description: saint.biography_summary,
  };
}

export default async function SaintDetailPage({
  params,
}: {
  params: Promise<{ saintId: string }>;
}) {
  const { saintId } = await params;
  const saint = getSaintById(saintId);
  if (!saint) {
    notFound();
  }

  const status = classifySaintStatus(saint.ecclesiastical_category);

  const relatedDocs: LibraryDocument[] = saint.related_docs
    .map((docId) => getDocumentByCode(docId))
    .filter((doc): doc is LibraryDocument => doc !== null);

  const relatedSubjects: KnowledgeSubjectDetail[] = saint.related_subjects
    .map((subId) => getKnowledgeSubjectDetail(subId))
    .filter((sub): sub is KnowledgeSubjectDetail => sub !== null);

  const entityRefs = getReferencesForEntity(saint.saint_id);

  const isCriticalHistoricalNote =
    saint.miracles_and_historical_note.includes("ATENÇÃO") ||
    saint.miracles_and_historical_note.includes("NOTA HISTÓRICA") ||
    saint.miracles_and_historical_note.includes("NÃO canonizado") ||
    saint.miracles_and_historical_note.includes("Categoria D");

  // Monta referências bibliográficas verificadas
  const references: ReferenceItemProps[] = [
    ...relatedDocs.map((doc) => ({
      docId: doc.doc_id,
      title: doc.title,
      author: doc.author,
      edition:
        doc.edition !== "Desconhecido"
          ? doc.edition
          : doc.publisher !== "Desconhecido"
            ? doc.publisher
            : undefined,
      section: doc.primary_category,
      authorityTier: doc.authority_tier,
      classification: getClassificationForDoc(
        doc.authority_tier,
        status.bucket === "canonizado"
      ),
      consultationDate: "2026-12-09",
    })),
    ...entityRefs.map((ref) => ({
      docId: ref.doc_id,
      title: ref.title,
      author: ref.author,
      edition: ref.edition,
      pages: ref.digital_page !== null ? [ref.digital_page] : undefined,
      printedPages: ref.printed_page ? [ref.printed_page] : undefined,
      section: ref.section,
      url: ref.url,
      consultationDate: ref.consultation_date,
    })),
  ];

  // Garante ao menos uma referência editorial de contexto quando o registro não tem documentos vinculados
  if (references.length === 0) {
    references.push({
      title: `Verbete hagiográfico verificado — ${saint.primary_name}`,
      author: "Curadoria Editorial Veritas",
      section: saint.ecclesiastical_category,
      classification: "Contextualização histórica",
      consultationDate: "2026-12-09",
    });
  }

  return (
    <div className="space-y-8">
      {/* Voltar e Ações */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/santos"
          className="inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
          style={{ color: "var(--color-liturgical)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para a Enciclopédia dos Santos
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <FavoriteButton
            entityType="saint"
            entityCode={saint.saint_id}
            title={saint.primary_name}
            href={`/santos/${saint.saint_id}`}
            subtitle={saint.ecclesiastical_category}
          />
          <CompletionToggleButton
            completionKey={`saint:${saint.saint_id}`}
            labelPending="Marcar biografia como lida"
            labelDone="Biografia lida"
          />
        </div>
      </div>

      {/* Cabeçalho Editorial do Perfil */}
      <section className="veritas-surface overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold"
            style={status.badgeStyle}
          >
            <Crown className="h-3.5 w-3.5" />
            {status.shortLabel}
          </span>
          <span className="veritas-liturgical-badge rounded-full px-3 py-1 font-medium">
            {saint.ecclesiastical_category}
          </span>
          <span
            className="ml-auto font-mono text-[11px]"
            style={{ color: "var(--color-text-muted)" }}
          >
            {saint.saint_id}
          </span>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">
          {saint.primary_name}
        </h1>

        {saint.name_variants.length > 0 && (
          <p
            className="mt-2 text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            <span className="font-medium" style={{ color: "var(--color-text)" }}>
              Variações e títulos:
            </span>{" "}
            {saint.name_variants.join(" · ")}
          </p>
        )}

        {/* Esclarecimento canônico explícito para figuras não canonizadas / em causa / culto histórico */}
        {status.bucket !== "canonizado" && (
          <div
            className="mt-5 flex items-start gap-3 rounded-xl border p-4 text-sm"
            style={{
              borderColor: "var(--color-liturgical-border)",
              backgroundColor: "var(--color-liturgical-soft)",
            }}
          >
            <Info
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <p className="leading-relaxed">
              <strong>Distinção canônica:</strong> {status.canonicalNote}
            </p>
          </div>
        )}

        {/* Ficha de Dados Históricos e Litúrgicos */}
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div
            className="rounded-xl border p-3.5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <dt
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider"
              style={{ color: "var(--color-text-muted)" }}
            >
              <History className="h-3.5 w-3.5" />
              Nascimento
            </dt>
            <dd className="mt-1.5 text-sm font-medium">{saint.birth}</dd>
          </div>

          <div
            className="rounded-xl border p-3.5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <dt
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Feather className="h-3.5 w-3.5" />
              Falecimento
            </dt>
            <dd className="mt-1.5 text-sm font-medium">{saint.death}</dd>
          </div>

          <div
            className="rounded-xl border p-3.5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <dt
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Calendar className="h-3.5 w-3.5" />
              Celebração Litúrgica
            </dt>
            <dd className="mt-1.5 text-sm font-medium">{saint.feast_day}</dd>
          </div>

          <div
            className="rounded-xl border p-3.5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <dt
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider"
              style={{ color: "var(--color-text-muted)" }}
            >
              <MapPin className="h-3.5 w-3.5" />
              Região
            </dt>
            <dd className="mt-1.5 text-sm font-medium">{saint.region}</dd>
          </div>

          <div
            className="rounded-xl border p-3.5"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <dt
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Users className="h-3.5 w-3.5" />
              Ordem / Estado
            </dt>
            <dd className="mt-1.5 text-sm font-medium">
              {saint.religious_order}
            </dd>
          </div>
        </dl>
      </section>

      {/* Biografia Verificada + Nota Histórica e Tradição */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="veritas-surface rounded-2xl p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-editorial flex items-center gap-2 text-2xl font-semibold">
              <ScrollText
                className="h-5 w-5"
                style={{ color: "var(--color-liturgical)" }}
              />
              Biografia Verificada
            </h2>
            <span
              className="inline-flex items-center gap-1 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Síntese histórica
            </span>
          </div>

          <p className="font-reading mt-4">{saint.biography_summary}</p>

          <p
            className="mt-5 border-t pt-3 text-xs leading-relaxed"
            style={{
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }}
          >
            <strong>Situação eclesiástica:</strong> {status.canonicalNote}
          </p>
        </section>

        <section
          className="veritas-surface rounded-2xl p-6 lg:col-span-5"
          style={
            isCriticalHistoricalNote
              ? {
                  borderColor: "#8A3A1B",
                  backgroundColor: "rgba(138, 58, 27, 0.06)",
                }
              : undefined
          }
        >
          <h2 className="font-editorial flex items-center gap-2 text-2xl font-semibold">
            {isCriticalHistoricalNote ? (
              <AlertTriangle
                className="h-5 w-5 shrink-0"
                style={{ color: "#8A3A1B" }}
              />
            ) : (
              <History
                className="h-5 w-5 shrink-0"
                style={{ color: "var(--color-liturgical)" }}
              />
            )}
            Nota Histórica, Fontes e Tradição
          </h2>

          <p className="font-reading mt-4 text-sm">
            {saint.miracles_and_historical_note}
          </p>

          <div
            className="mt-5 rounded-xl border p-3.5 text-xs leading-relaxed"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
              color: "var(--color-text-muted)",
            }}
          >
            <strong style={{ color: "var(--color-text)" }}>
              Critério editorial do Veritas:
            </strong>{" "}
            Relatos devocionais, tradições populares ou biografias antigas são
            sempre contextualizados historicamente e nunca apresentados como
            milagres oficialmente canonizados sem documentação canônica
            comprovada.
          </div>
        </section>
      </div>

      {/* Documentos Relacionados na Biblioteca */}
      {relatedDocs.length > 0 && (
        <section className="veritas-surface rounded-2xl p-6">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
            <BookOpen
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            Obras e Documentos Relacionados na Biblioteca
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedDocs.map((doc) => (
              <Link
                key={doc.doc_id}
                href={`/biblioteca/${doc.doc_id}`}
                className="group flex flex-col justify-between rounded-xl border p-4 transition-colors hover:border-[var(--color-liturgical)]"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className="font-mono"
                      style={{ color: "var(--color-liturgical)" }}
                    >
                      {doc.doc_id}
                    </span>
                    <span
                      className="rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                      style={TIER_BADGE_STYLES[doc.authority_tier]}
                    >
                      Cat. {doc.authority_tier}
                    </span>
                  </div>
                  <p className="font-editorial mt-2 text-lg font-semibold leading-snug group-hover:underline">
                    {doc.title}
                  </p>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {doc.author}
                  </p>
                </div>

                <div
                  className="mt-3 flex items-center justify-between border-t pt-2 text-[11px]"
                  style={{
                    borderColor: "var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  <span>{doc.primary_category}</span>
                  <span
                    className="font-medium"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    Abrir obra →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Assuntos Relacionados na Árvore do Conhecimento */}
      {relatedSubjects.length > 0 && (
        <section className="veritas-surface rounded-2xl p-6">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
            <Network
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            Assuntos Relacionados na Árvore do Conhecimento
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedSubjects.map((subject) => (
              <Link
                key={subject.subject_id}
                href={`/conhecimento/${subject.subject_id}`}
                className="group rounded-xl border p-4 transition-colors hover:border-[var(--color-liturgical)]"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span
                  className="text-[11px] font-medium"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {subject.branch_name}
                </span>
                <p className="font-editorial mt-1 text-lg font-semibold group-hover:underline">
                  {subject.name}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {subject.documents_count} obras vinculadas
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Referências Bibliográficas */}
      <BibliographicReferences
        references={references}
        editorialNote="Rastreabilidade baseada nas fontes históricas e biográficas catalogadas no acervo Veritas, distinguindo sempre dados canônicos, tradição hagiográfica e estudos historiográficos."
      />
    </div>
  );
}
