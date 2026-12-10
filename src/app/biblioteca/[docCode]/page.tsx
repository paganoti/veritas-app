import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  AlertTriangle,
  ArrowLeft,
  BookCopy,
  BookOpen,
  Crown,
  FileWarning,
  Globe,
  Info,
  Network,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Tag,
} from "lucide-react";
import type {
  AuthorityTier,
  KnowledgeSubjectDetail,
  LibraryDocument,
  SaintItem,
} from "@/types/veritas";
import {
  getAllSaints,
  getDocumentByCode,
  getKnowledgeSubjectDetail,
  getReferencesForEntity,
} from "@/repositories/research-repository";
import {
  CompletionToggleButton,
  FavoriteButton,
} from "@/components/ui/favorite-button";
import {
  BibliographicReferences,
  type ContentClassificationBadge,
  type ReferenceItemProps,
} from "@/components/ui/bibliographic-references";
import { PdfReaderClient } from "@/features/library/pdf-reader-client";

interface CoverPalette {
  bg: string;
  spine: string;
  ornament: string;
  label: string;
}

const CATEGORY_COVER_PALETTES: Record<string, CoverPalette> = {
  Doutrina: {
    bg: "#4A2130",
    spine: "#351521",
    ornament: "#D7B878",
    label: "Doutrina",
  },
  "Sagrada Escritura e Patrística": {
    bg: "#5A3825",
    spine: "#3F2517",
    ornament: "#DEC089",
    label: "Escritura & Patrística",
  },
  "Liturgia e Sacramentos": {
    bg: "#214A38",
    spine: "#163527",
    ornament: "#D7B878",
    label: "Liturgia",
  },
  "História da Igreja": {
    bg: "#263B54",
    spine: "#1A293C",
    ornament: "#D6BA82",
    label: "História",
  },
  Espiritualidade: {
    bg: "#432E59",
    spine: "#2F1E40",
    ornament: "#D9C190",
    label: "Espiritualidade",
  },
  Apologética: {
    bg: "#2C354C",
    spine: "#1E2436",
    ornament: "#D8B979",
    label: "Apologética",
  },
  "Filosofia e Cultura Cristã": {
    bg: "#5A4728",
    spine: "#41321B",
    ornament: "#E3C88E",
    label: "Filosofia",
  },
  "Moral, Família e Doutrina Social": {
    bg: "#642B2B",
    spine: "#491D1D",
    ornament: "#DEC089",
    label: "Moral & Social",
  },
};

function getCategoryPalette(category: string): CoverPalette {
  return (
    CATEGORY_COVER_PALETTES[category] ?? {
      bg: "#45332B",
      spine: "#2F221C",
      ornament: "#D7B878",
      label: "Acervo",
    }
  );
}

const LANGUAGE_LABELS: Record<string, string> = {
  pt: "Português",
  la: "Latim",
  en: "Inglês",
  Desconhecido: "Não identificado",
};

const TIER_INFO: Record<
  AuthorityTier,
  { label: string; short: string; description: string; badgeStyle: React.CSSProperties }
> = {
  A: {
    label: "Categoria A · Oficial / Normativa",
    short: "Categoria A",
    description:
      "Documentos do Magistério da Igreja Católica, Sagrada Escritura, Concílios Ecumênicos, Catecismos oficiais e atos episcopais normativos.",
    badgeStyle: {
      backgroundColor: "#24573A",
      color: "#FAF6EE",
      borderColor: "#1B432C",
    },
  },
  B: {
    label: "Categoria B · Teológica / Histórica",
    short: "Categoria B",
    description:
      "Obras de Padres e Doutores da Igreja, manuais teológicos clássicos, historiografia eclesiástica e estudos de referência reconhecida.",
    badgeStyle: {
      backgroundColor: "#263B54",
      color: "#FAF6EE",
      borderColor: "#1B2A3D",
    },
  },
  C: {
    label: "Categoria C · Formação / Espiritualidade",
    short: "Categoria C",
    description:
      "Obras de formação católica, apologética pastoral, biografias edificantes, espiritualidade e devoção aprovadas para estudo complementar.",
    badgeStyle: {
      backgroundColor: "#6C5442",
      color: "#FAF6EE",
      borderColor: "#513E30",
    },
  },
  D: {
    label: "Categoria D · Revisão Editorial Obrigatória",
    short: "Categoria D",
    description:
      "Obras que exigem discernimento histórico-doutrinal, verificação crítica de autoria ou contextualização teológica. Não integram a formação diária normativa.",
    badgeStyle: {
      backgroundColor: "#8A3A1B",
      color: "#FAF6EE",
      borderColor: "#6B2B12",
    },
  },
};

const COPYRIGHT_LABELS: Record<string, string> = {
  protegido_direitos_autorais:
    "Obra protegida por direitos autorais — redistribuição pública bloqueada.",
  direitos_nao_verificados_restrito_local:
    "Situação autoral não verificada integralmente — acesso integral restrito ao modo pessoal local.",
  magisterio_traducao_verificar_origem:
    "Documento magisterial com tradução sujeita a verificação de origem/licença — consulte o portal oficial da Santa Sé ou o modo local.",
  magisterio_lev_verificar_reproducao:
    "Documento magisterial ou compilação editorial vinculada à Libreria Editrice Vaticana / editora — reprodução integral restrita.",
  obra_original_antiga_traducao_protegida:
    "Obra original antiga cuja tradução moderna permanece protegida por direitos autorais.",
  traducao_protegida_verificar_licenca:
    "Tradução protegida por direitos autorais — redistribuição pública desabilitada.",
  compilacao_protegida_oracoes_tradicionais:
    "Compilação editorial protegida, embora reúna orações tradicionais da Igreja.",
  container_misto_protegido:
    "Volume coletivo ou arquivo composto protegido — indisponível para distribuição pública.",
  nota_pessoal_acervo:
    "Nota privada de estudo vinculada ao acervo local — não publicável.",
};

const TEXT_QUALITY_LABELS: Record<string, string> = {
  alta: "Camada de texto digital íntegra",
  media: "Camada de texto digital parcial",
  baixa_parcialmente_escaneado: "Documento parcialmente escaneado (OCR parcial)",
  sem_camada_texto_escaneado: "PDF escaneado sem camada de texto (OCR pendente)",
};

function getClassificationForTier(
  tier: AuthorityTier
): ContentClassificationBadge {
  switch (tier) {
    case "A":
      return "Documento oficial";
    case "B":
      return "Estudo teológico";
    case "C":
      return "Contextualização histórica";
    case "D":
      return "Reflexão editorial";
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ docCode: string }>;
}): Promise<Metadata> {
  const { docCode } = await params;
  const doc = getDocumentByCode(docCode);
  if (!doc) {
    return { title: "Obra não encontrada · Biblioteca" };
  }
  return {
    title: `${doc.title} · Biblioteca`,
    description:
      doc.original_summary ??
      `${doc.title} (${doc.author}) — ficha bibliográfica rastreada na Biblioteca Católica Veritas.`,
  };
}

export default async function LibraryDocumentDetailPage({
  params,
}: {
  params: Promise<{ docCode: string }>;
}) {
  const { docCode } = await params;
  const doc = getDocumentByCode(docCode);
  if (!doc) {
    notFound();
  }

  const palette = getCategoryPalette(doc.primary_category);
  const tierMeta = TIER_INFO[doc.authority_tier];

  // Resolve assuntos relacionados na Árvore do Conhecimento
  const relatedSubjects: KnowledgeSubjectDetail[] = doc.related_subjects
    .map((id) => getKnowledgeSubjectDetail(id))
    .filter((item): item is KnowledgeSubjectDetail => item !== null);

  // Resolve santos relacionados (via doc.related_saints e referência inversa saint.related_docs)
  const allSaints = getAllSaints();
  const relatedSaintsMap = new Map<string, SaintItem>();
  for (const saintId of doc.related_saints) {
    const found = allSaints.find((s) => s.saint_id === saintId);
    if (found) relatedSaintsMap.set(found.saint_id, found);
  }
  for (const saint of allSaints) {
    if (saint.related_docs.includes(doc.doc_id)) {
      relatedSaintsMap.set(saint.saint_id, saint);
    }
  }
  const relatedSaints = Array.from(relatedSaintsMap.values());

  // Resolve documentos complementares
  const complementaryDocs: LibraryDocument[] = doc.related_docs
    .filter((id) => id !== doc.doc_id)
    .map((id) => getDocumentByCode(id))
    .filter((item): item is LibraryDocument => item !== null);

  const duplicateMasterDoc = doc.exact_duplicate_of
    ? getDocumentByCode(doc.exact_duplicate_of)
    : null;

  // Monta referências bibliográficas verificadas
  const linkedRefs = getReferencesForEntity(doc.doc_id);
  const isMagisterial =
    doc.authority_tier === "A" ||
    doc.publisher.toLowerCase().includes("vaticano") ||
    doc.publisher.toLowerCase().includes("santa sé") ||
    doc.copyright_status.includes("magisterio");

  const references: ReferenceItemProps[] = [
    {
      docId: doc.doc_id,
      title: doc.subtitle ? `${doc.title} — ${doc.subtitle}` : doc.title,
      author: doc.author,
      edition:
        doc.edition !== "Desconhecido"
          ? `${doc.edition}${doc.publisher !== "Desconhecido" ? ` · ${doc.publisher}` : ""}`
          : doc.publisher !== "Desconhecido"
            ? doc.publisher
            : undefined,
      section: doc.primary_category,
      authorityTier: doc.authority_tier,
      classification: getClassificationForTier(doc.authority_tier),
      url: isMagisterial
        ? `https://www.vatican.va/content/vatican/pt/search.html?q=${encodeURIComponent(doc.title)}`
        : null,
      consultationDate: "2026-12-09",
    },
    ...linkedRefs.map((ref) => ({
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

  const languageLabel = LANGUAGE_LABELS[doc.language] ?? doc.language;
  const copyrightDescription =
    COPYRIGHT_LABELS[doc.copyright_status] ??
    "Acesso integral sujeito à verificação de direitos autorais; redistribuição pública bloqueada.";
  const textQualityLabel =
    TEXT_QUALITY_LABELS[doc.extracted_text_quality] ??
    doc.extracted_text_quality;

  return (
    <div className="space-y-8">
      {/* Navegação de retorno */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/biblioteca"
          className="inline-flex items-center gap-1.5 text-xs font-medium underline-offset-4 hover:underline"
          style={{ color: "var(--color-liturgical)" }}
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para a Biblioteca Católica
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <FavoriteButton
            entityType="document"
            entityCode={doc.doc_id}
            title={doc.title}
            href={`/biblioteca/${doc.doc_id}`}
            subtitle={`${doc.author} · Categoria ${doc.authority_tier}`}
          />
          <CompletionToggleButton
            completionKey={`document:${doc.doc_id}`}
            labelPending="Marcar obra como lida"
            labelDone="Obra lida"
          />
        </div>
      </div>

      {/* Aviso Editorial Explícito para Categoria D */}
      {doc.authority_tier === "D" && (
        <aside
          role="alert"
          className="rounded-2xl border-2 p-5"
          style={{
            borderColor: "#8A3A1B",
            backgroundColor: "rgba(138, 58, 27, 0.10)",
          }}
        >
          <div className="flex items-start gap-3">
            <ShieldAlert
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: "#8A3A1B" }}
            />
            <div className="space-y-1.5">
              <h2 className="font-editorial text-xl font-semibold">
                Aviso Editorial Obrigatório — Obra de Categoria D
              </h2>
              <p className="text-sm leading-relaxed">
                Esta obra está classificada na{" "}
                <strong>Categoria D (Revisão Editorial Obrigatória)</strong>. Ela
                não representa o Magistério oficial da Igreja Católica, não
                integra a formação diária normativa do Veritas e pode conter
                posições controversas, ausência de autoria verificada ou
                enunciados que exigem discernimento teológico e histórico
                rigoroso à luz do Catecismo da Igreja Católica e dos documentos
                magisteriais.
              </p>
            </div>
          </div>
        </aside>
      )}

      {/* Aviso de duplicata exata, se aplicável */}
      {duplicateMasterDoc && (
        <div
          className="veritas-surface flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 text-xs"
        >
          <p className="flex items-center gap-2">
            <Info
              className="h-4 w-4 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <span>
              Este registro corresponde a uma cópia catalogada de{" "}
              <strong>{duplicateMasterDoc.title}</strong> (
              {duplicateMasterDoc.doc_id}).
            </span>
          </p>
          <Link
            href={`/biblioteca/${duplicateMasterDoc.doc_id}`}
            className="font-medium underline"
            style={{ color: "var(--color-liturgical)" }}
          >
            Abrir registro principal →
          </Link>
        </div>
      )}

      {/* Cabeçalho Bibliográfico com Capa Clássica */}
      <section className="veritas-surface overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Capa Tipográfica Clássica */}
          <div className="lg:col-span-4">
            <div
              className="relative mx-auto flex min-h-[340px] max-w-[290px] flex-col justify-between overflow-hidden rounded-xl p-6 pl-9 shadow-lg"
              style={{
                backgroundColor: palette.bg,
                color: "#FAF5E8",
              }}
            >
              {/* Lombada */}
              <div
                className="absolute inset-y-0 left-0 w-4"
                style={{
                  backgroundColor: palette.spine,
                  borderRight: `1px solid ${palette.ornament}66`,
                }}
                aria-hidden="true"
              />
              {/* Moldura dupla */}
              <div
                className="pointer-events-none absolute inset-3 left-6 rounded-sm border"
                style={{ borderColor: `${palette.ornament}55` }}
                aria-hidden="true"
              />

              <div className="relative flex items-start justify-between gap-2">
                <span
                  className="font-ceremonial text-[10px] tracking-[0.16em] uppercase"
                  style={{ color: palette.ornament }}
                >
                  {palette.label}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold"
                  style={tierMeta.badgeStyle}
                >
                  {doc.authority_tier === "D" && (
                    <AlertTriangle className="h-3 w-3" />
                  )}
                  {tierMeta.short}
                </span>
              </div>

              <div className="relative my-5 text-center">
                <div
                  className="mx-auto mb-3 h-px w-12"
                  style={{ backgroundColor: `${palette.ornament}99` }}
                  aria-hidden="true"
                />
                <p className="font-editorial text-2xl font-semibold leading-snug text-[#FAF5E8]">
                  {doc.title}
                </p>
                {doc.subtitle && (
                  <p className="mt-2 text-xs italic text-[#E7DAC0]">
                    {doc.subtitle}
                  </p>
                )}
                <div
                  className="mx-auto mt-3 h-px w-12"
                  style={{ backgroundColor: `${palette.ornament}99` }}
                  aria-hidden="true"
                />
              </div>

              <div className="relative space-y-1 text-center">
                <p className="text-xs font-medium text-[#F2E9D6]">
                  {doc.author}
                </p>
                <p
                  className="font-mono text-[10px] tracking-widest"
                  style={{ color: palette.ornament }}
                >
                  {doc.doc_id} · {doc.library_item_id}
                </p>
              </div>
            </div>
          </div>

          {/* Ficha Bibliográfica Completa */}
          <div className="flex flex-col justify-between space-y-6 lg:col-span-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold"
                  style={tierMeta.badgeStyle}
                >
                  {doc.authority_tier === "D" ? (
                    <AlertTriangle className="h-3.5 w-3.5" />
                  ) : (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  )}
                  {tierMeta.label}
                </span>
                <Link
                  href={`/biblioteca?category=${encodeURIComponent(doc.primary_category)}`}
                  className="veritas-liturgical-badge rounded-full px-3 py-1 font-medium hover:opacity-85"
                >
                  {doc.primary_category}
                </Link>
                {doc.secondary_categories.map((cat) => (
                  <span
                    key={cat}
                    className="rounded-full border px-2.5 py-0.5 text-[11px]"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {cat}
                  </span>
                ))}
              </div>

              <div>
                <h1 className="font-editorial text-3xl font-semibold tracking-tight sm:text-4xl">
                  {doc.title}
                </h1>
                {doc.subtitle && (
                  <p
                    className="font-editorial mt-1.5 text-xl italic"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {doc.subtitle}
                  </p>
                )}
                <p className="mt-2 text-base font-medium">
                  Por{" "}
                  <Link
                    href={`/biblioteca?q=${encodeURIComponent(doc.author)}`}
                    className="underline-offset-4 hover:underline"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {doc.author}
                  </Link>
                </p>
              </div>

              {doc.original_summary && (
                <p
                  className="font-reading rounded-xl border p-4 text-sm"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  {doc.original_summary}
                </p>
              )}

              {/* Grade de Metadados Bibliográficos */}
              <dl className="grid gap-3 pt-1 sm:grid-cols-2 lg:grid-cols-3">
                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <dt
                    className="text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Editora
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {doc.publisher !== "Desconhecido"
                      ? doc.publisher
                      : "Não informada"}
                  </dd>
                </div>

                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <dt
                    className="text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Edição
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {doc.edition !== "Desconhecido"
                      ? doc.edition
                      : "Não identificada"}
                  </dd>
                </div>

                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <dt
                    className="text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Ano / Indício
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {doc.year !== "Desconhecido" ? doc.year : "Não identificado"}
                  </dd>
                </div>

                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <dt
                    className="flex items-center gap-1 text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <Globe className="h-3 w-3" />
                    Idioma
                  </dt>
                  <dd className="mt-1 text-sm font-medium">{languageLabel}</dd>
                </div>

                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <dt
                    className="flex items-center gap-1 text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    <BookOpen className="h-3 w-3" />
                    Extensão
                  </dt>
                  <dd className="mt-1 text-sm font-medium">
                    {doc.page_count !== null
                      ? `${doc.page_count} páginas`
                      : "Não informado"}
                  </dd>
                </div>

                <div
                  className="rounded-xl border p-3"
                  style={{
                    borderColor: "var(--color-border)",
                    backgroundColor: "var(--color-background)",
                  }}
                >
                  <dt
                    className="text-[11px] uppercase tracking-wider"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Qualidade Digital
                  </dt>
                  <dd className="mt-1 text-xs font-medium leading-snug">
                    {textQualityLabel}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Palavras-chave */}
            {doc.keywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2">
                <Tag
                  className="mr-1 h-3.5 w-3.5"
                  style={{ color: "var(--color-text-muted)" }}
                />
                {doc.keywords.slice(0, 10).map((kw) => (
                  <Link
                    key={kw}
                    href={`/biblioteca?q=${encodeURIComponent(kw)}`}
                    className="rounded-md border px-2 py-0.5 text-[11px] transition-colors hover:border-[var(--color-liturgical)]"
                    style={{
                      borderColor: "var(--color-border)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    {kw}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Classificação de Autoridade e Transparência de Direitos Autorais */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="veritas-surface rounded-2xl p-5">
          <h2 className="font-editorial flex items-center gap-2 text-lg font-semibold">
            <ShieldCheck
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            Selo de Autoridade ({tierMeta.short})
          </h2>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            {tierMeta.description}
          </p>
        </div>

        <div className="veritas-surface rounded-2xl p-5">
          <h2 className="font-editorial flex items-center gap-2 text-lg font-semibold">
            <Scale
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            Situação de Direitos Autorais
          </h2>
          <p
            className="mt-2 text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            {copyrightDescription}
          </p>
          <p
            className="mt-2 flex items-center gap-1.5 text-xs font-medium"
            style={{ color: "var(--color-liturgical)" }}
          >
            <FileWarning className="h-3.5 w-3.5 shrink-0" />
            Publicação pública de texto integral: desabilitada por política
            editorial conservadora.
          </p>
        </div>
      </section>

      {/* Leitor PDF.js Sob Demanda */}
      <PdfReaderClient
        docCode={doc.doc_id}
        title={doc.title}
        author={doc.author}
        authorityTier={doc.authority_tier}
        publisher={doc.publisher}
        copyrightStatus={doc.copyright_status}
        totalPagesHint={doc.page_count}
      />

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
            {relatedSubjects.map((sub) => (
              <Link
                key={sub.subject_id}
                href={`/conhecimento/${sub.subject_id}`}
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
                  {sub.branch_name}
                </span>
                <p className="font-editorial mt-1 text-lg font-semibold group-hover:underline">
                  {sub.name}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {sub.documents_count} obras vinculadas
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Santos Relacionados */}
      {relatedSaints.length > 0 && (
        <section className="veritas-surface rounded-2xl p-6">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
            <Crown
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            Santos e Figuras Relacionadas
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {relatedSaints.map((saint) => (
              <Link
                key={saint.saint_id}
                href={`/santos/${saint.saint_id}`}
                className="group rounded-xl border p-4 transition-colors hover:border-[var(--color-liturgical)]"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <span className="veritas-liturgical-badge inline-block rounded px-2 py-0.5 text-[10px] font-medium">
                  {saint.ecclesiastical_category}
                </span>
                <p className="font-editorial mt-2 text-lg font-semibold group-hover:underline">
                  {saint.primary_name}
                </p>
                <p
                  className="mt-1 line-clamp-2 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {saint.biography_summary}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Documentos Complementares */}
      {complementaryDocs.length > 0 && (
        <section className="veritas-surface rounded-2xl p-6">
          <h2 className="font-editorial flex items-center gap-2 text-xl font-semibold">
            <BookCopy
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            Documentos Complementares na Biblioteca
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {complementaryDocs.map((rel) => (
              <Link
                key={rel.doc_id}
                href={`/biblioteca/${rel.doc_id}`}
                className="group rounded-xl border p-4 transition-colors hover:border-[var(--color-liturgical)]"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className="font-mono"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    {rel.doc_id}
                  </span>
                  <span
                    className="rounded border px-1.5 py-0.5 text-[10px] font-semibold"
                    style={TIER_INFO[rel.authority_tier].badgeStyle}
                  >
                    Cat. {rel.authority_tier}
                  </span>
                </div>
                <p className="font-editorial mt-1.5 text-lg font-semibold leading-snug group-hover:underline">
                  {rel.title}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {rel.author}
                  {rel.page_count ? ` · ${rel.page_count} págs.` : ""}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Referências Bibliográficas e Rastreabilidade */}
      <BibliographicReferences
        references={references}
        editorialNote="Metadados bibliográficos verificados a partir do catálogo curado do Veritas. O texto integral não é publicado neste ambiente público para pleno respeito aos direitos autorais."
      />
    </div>
  );
}
