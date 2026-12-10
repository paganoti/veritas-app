"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CalendarCheck2,
  CircleUserRound,
  CheckCircle2,
  Database,
  FileSearch,
  FileWarning,
  Info,
  Lock,
  Scale,
  Terminal,
} from "lucide-react";
import type { EditorialStatus, LibraryDocument } from "@/types/veritas";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { AvatarManagement } from "./avatar-management";

export interface AdminQualityTelemetry {
  totalCatalogedDocuments: number;
  uniqueDocuments: number;
  tierCounts: { A: number; B: number; C: number; D: number };
  needsOcr: number;
  missingMetadata: number;
  copyrightRestrictedCount: number;
  curiositiesCount: number;
  studiesCount: number;
  dailyPrayersCount: number;
  prayersCatalogCount: number;
  saintsCount: number;
  catechismsCount: number;
  catechismPlansCount: number;
  apologeticsCount: number;
  studyPathsCount: number;
  referencesCount: number;
  annualTriadDaysReady: number;
  tierDPendingReview: LibraryDocument[];
  upcomingPreview: Array<{
    day: number;
    curiosityId: string;
    curiosityTitle: string;
    studyId: string;
    studyTitle: string;
    prayerId: string;
    prayerTitle: string;
  }>;
}

export interface AdminTriadAudit {
  targetDays: number;
  scheduledDays: number;
  duplicateCuriosities: number;
  duplicateStudies: number;
  tierDItemsInTriad: number;
  generatedAt: string;
}

type AdminTab = "daily" | "editorial" | "governance" | "avatars";

const EDITORIAL_STATUS_LABELS: Record<EditorialStatus, string> = {
  draft: "Rascunho (draft)",
  pending_review: "Retido para revisão (pending_review)",
  approved: "Aprovado com nota pastoral (approved)",
  published: "Publicado (published)",
  archived: "Arquivado (archived)",
};

const TIER_DESCRIPTIONS: Record<"A" | "B" | "C" | "D", string> = {
  A: "Magistério, Escritura, Catecismos e documentos oficiais",
  B: "Padres da Igreja, Doutores, Santos e teólogos clássicos",
  C: "Obras históricas, manuais, apologética e espiritualidade",
  D: "Quarentena editorial (revisão doutrinária obrigatória)",
};

export function AdminDashboardClient({
  telemetry,
  triadAudit,
  isLocalInspectionMode,
  adminUser,
}: {
  telemetry: AdminQualityTelemetry;
  triadAudit: AdminTriadAudit;
  isLocalInspectionMode: boolean;
  adminUser: {
    id: string;
    email: string;
    displayName: string;
    role: "member" | "editor" | "admin";
  } | null;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>("daily");
  const [editorialStatuses, setEditorialStatuses] = useState<
    Record<string, EditorialStatus>
  >(() =>
    Object.fromEntries(
      telemetry.tierDPendingReview.map((doc) => [doc.doc_id, "pending_review"])
    )
  );
  const [savingDocId, setSavingDocId] = useState<string | null>(null);
  const [editorialFeedback, setEditorialFeedback] = useState<string | null>(
    null
  );

  const handleStatusChange = async (
    docCode: string,
    nextStatus: EditorialStatus
  ) => {
    setEditorialStatuses((prev) => ({ ...prev, [docCode]: nextStatus }));
    setEditorialFeedback(null);

    if (isLocalInspectionMode) {
      setEditorialFeedback(
        `Estado de ${docCode} atualizado para "${EDITORIAL_STATUS_LABELS[nextStatus]}" em simulação local (sem persistência em nuvem até conectar Supabase).`
      );
      return;
    }

    setSavingDocId(docCode);
    try {
      const supabase = createClient();
      if (!supabase) {
        setEditorialFeedback(
          `Estado de ${docCode} atualizado localmente na sessão.`
        );
        return;
      }
      const { error } = await supabase
        .schema("veritas_content")
        .from("documents")
        .update({ editorial_status: nextStatus })
        .eq("doc_code", docCode);

      if (error) {
        setEditorialFeedback(
          `Estado de ${docCode} marcado na interface (${nextStatus}). Persistência remota retornou: ${error.message}`
        );
      } else {
        setEditorialFeedback(
          `Estado editorial de ${docCode} persistido via Supabase RLS como "${nextStatus}".`
        );
      }
    } finally {
      setSavingDocId(null);
    }
  };

  const totalUnique = Math.max(telemetry.uniqueDocuments, 1);

  const governanceGaps = [
    {
      title: "CNBB e Lecionário Oficial (Palavra do Dia)",
      severity: "Direitos Autorais",
      summary:
        "Os textos bíblicos litúrgicos oficiais do Lecionário da CNBB possuem direitos autorais vigentes no Brasil. O Veritas mantém apenas referências litúrgicas e encaminhamento seguro às fontes oficiais sem reproduzir indevidamente o texto integral.",
      action:
        "Manter linkagem verificada para CNBB / Liturgia Diária até eventual licenciamento formal.",
    },
    {
      title: "Liturgia das Horas Oficial",
      severity: "Direitos Autorais",
      summary:
        "A tradução oficial brasileira da Liturgia das Horas é protegida. O módulo espiritual apresenta orientação estrutural sobre as Horas canônicas e links verificados para consulta legítima.",
      action:
        "Preservar separação entre guia didático original e textos oficiais licenciados.",
    },
    {
      title: `OCR Seletivo (${telemetry.needsOcr} obras pendentes)`,
      severity: "Qualidade de Extração",
      summary: `${telemetry.needsOcr} obras digitalizadas de imagem ainda requerem OCR seletivo para indexação de texto integral e verificação página a página.`,
      action:
        "Priorizar obras Categoria A e B em domínio público com conferência manual de amostragem.",
    },
    {
      title: `Licenciamento Público (${telemetry.copyrightRestrictedCount}/${telemetry.uniqueDocuments} travadas)`,
      severity: "Conformidade Legal",
      summary:
        "Por cautela jurídica, obras sem comprovação explícita de domínio público ou licença aberta permanecem com can_publish_full_text = false, liberadas apenas para leitura privada local ou consulta de metadados.",
      action:
        "Auditar individualmente edições em domínio público antes de habilitar texto integral em ambiente público.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Banner transparente no Modo de Inspeção Local */}
      {isLocalInspectionMode && (
        <div
          role="status"
          className="veritas-surface flex items-start gap-3 rounded-xl p-4"
          style={{ borderColor: "var(--color-liturgical)" }}
        >
          <Info
            className="mt-0.5 h-5 w-5 shrink-0"
            style={{ color: "var(--color-liturgical)" }}
          />
          <div className="text-sm">
            <p className="font-semibold">
              Modo de Inspeção Local (Supabase não configurado — proteção
              RLS/Admin ativa ao conectar Supabase)
            </p>
            <p
              className="mt-0.5 text-xs leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              As métricas abaixo são lidas diretamente dos conjuntos validados
              em <code>veritas-research/</code>. Assim que{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> forem configuradas,
              esta rota exigirá autenticação com perfil{" "}
              <code>role = &quot;admin&quot;</code> no servidor (403 caso
              contrário).
            </p>
          </div>
        </div>
      )}

      {/* Cabeçalho */}
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p
            className="font-ceremonial text-xs tracking-[0.2em] uppercase"
            style={{ color: "var(--color-liturgical)" }}
          >
            Governança &amp; Qualidade do Acervo
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold sm:text-4xl">
            Painel Administrativo Veritas
          </h1>
          <p
            className="mt-1.5 max-w-2xl text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            Auditoria em tempo real dos documentos catalogados, cobertura da
            tríade diária anual, quarentena editorial Categoria D e governança
            de importação.
          </p>
        </div>

        {adminUser && (
          <div className="veritas-liturgical-badge rounded-xl px-3.5 py-2 text-xs">
            <span className="font-semibold">{adminUser.displayName}</span> ·{" "}
            <span>{adminUser.email}</span> ({adminUser.role})
          </div>
        )}
      </header>

      {/* ====================================================================
          VISÃO GERAL DE QUALIDADE DOS DADOS (KPIs)
         ==================================================================== */}
      <section
        aria-label="Indicadores de qualidade do acervo"
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <KpiCard
          label="Documentos Catalogados"
          value={`${telemetry.totalCatalogedDocuments}`}
          detail={`${telemetry.uniqueDocuments} únicos · ${
            telemetry.totalCatalogedDocuments - telemetry.uniqueDocuments
          } duplicatas exatas sinalizadas`}
          icon={<Database className="h-4 w-4" />}
        />
        <KpiCard
          label="Tríade Diária Pronta"
          value={`${telemetry.annualTriadDaysReady}/${triadAudit.targetDays}`}
          detail={`${telemetry.curiositiesCount} curiosidades · ${telemetry.studiesCount} estudos · ${telemetry.dailyPrayersCount} orações`}
          icon={<CalendarCheck2 className="h-4 w-4" />}
        />
        <KpiCard
          label="Referências Centralizadas"
          value={telemetry.referencesCount.toLocaleString("pt-BR")}
          detail={`${telemetry.saintsCount} santos · ${telemetry.catechismsCount} catecismos · ${telemetry.apologeticsCount} Q&A`}
          icon={<BookOpen className="h-4 w-4" />}
        />
        <KpiCard
          label="Pendências de Curadoria"
          value={`${telemetry.needsOcr} OCR`}
          detail={`${telemetry.missingMetadata} metadados incompletos · ${telemetry.copyrightRestrictedCount} com trava autoral`}
          icon={<FileWarning className="h-4 w-4" />}
        />
      </section>

      {/* Distribuição por Categoria de Autoridade A/B/C/D */}
      <section
        aria-label="Distribuição por categoria de autoridade"
        className="veritas-surface rounded-2xl p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-semibold">
              Distribuição por Categoria de Autoridade (Obras Únicas)
            </h2>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Classificação editorial de todas as {telemetry.uniqueDocuments}{" "}
              obras únicas catalogadas.
            </p>
          </div>
          <span className="veritas-liturgical-badge rounded-full px-3 py-1 text-xs font-medium">
            {telemetry.prayersCatalogCount} orações no catálogo ·{" "}
            {telemetry.catechismPlansCount} planos anuais ·{" "}
            {telemetry.studyPathsCount} trilhas
          </span>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {(["A", "B", "C", "D"] as const).map((tier) => {
            const count = telemetry.tierCounts[tier];
            const pct = Math.round((count / totalUnique) * 100);
            const isQuarantine = tier === "D";
            return (
              <div
                key={tier}
                className="rounded-xl border p-4"
                style={{
                  borderColor: isQuarantine
                    ? "var(--color-liturgical-border)"
                    : "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-ceremonial text-xs font-semibold tracking-wider uppercase">
                    Categoria {tier}
                  </span>
                  <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-xs font-semibold">
                    {count} ({pct}%)
                  </span>
                </div>
                <div
                  className="mt-2.5 h-2 w-full overflow-hidden rounded-full"
                  style={{ backgroundColor: "var(--color-surface-elevated)" }}
                >
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(pct, count > 0 ? 4 : 0)}%`,
                      backgroundColor: "var(--color-liturgical)",
                    }}
                  />
                </div>
                <p
                  className="mt-2 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {TIER_DESCRIPTIONS[tier]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Abas funcionais */}
      <nav
        aria-label="Módulos administrativos"
        className="flex flex-wrap gap-2 border-b pb-3"
        style={{ borderColor: "var(--color-border)" }}
      >
        {[
          {
            id: "daily" as const,
            label: "Publicações Diárias",
            badge: `${telemetry.annualTriadDaysReady}/${triadAudit.targetDays}`,
            icon: <CalendarCheck2 className="h-4 w-4" />,
          },
          {
            id: "editorial" as const,
            label: "Revisão Editorial (Categoria D)",
            badge: `${telemetry.tierCounts.D}`,
            icon: <FileSearch className="h-4 w-4" />,
          },
          {
            id: "governance" as const,
            label: "Lacunas e Governança",
            badge: `${governanceGaps.length}`,
            icon: <Scale className="h-4 w-4" />,
          },
          ...(adminUser?.role === "admin" ? [{
            id: "avatars" as const,
            label: "Avatares",
            badge: "",
            icon: <CircleUserRound className="h-4 w-4" />,
          }] : []),
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={active}
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-medium transition-colors"
              style={
                active
                  ? {
                      backgroundColor: "var(--color-liturgical)",
                      color: "var(--color-liturgical-on)",
                    }
                  : {
                      backgroundColor: "var(--color-surface)",
                      color: "var(--color-text)",
                      border: "1px solid var(--color-border)",
                    }
              }
            >
              {tab.icon}
              <span>{tab.label}</span>
              <span
                className="rounded-full px-1.5 py-0.5 text-[11px]"
                style={{
                  backgroundColor: active
                    ? "rgba(255,255,255,0.18)"
                    : "var(--color-liturgical-soft)",
                  color: active
                    ? "var(--color-liturgical-on)"
                    : "var(--color-liturgical)",
                }}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </nav>

      {/* ====================================================================
          ABA 1: PUBLICAÇÕES DIÁRIAS
         ==================================================================== */}
      {activeTab === "daily" && (
        <section
          aria-label="Auditoria das Publicações Diárias"
          className="space-y-4"
        >
          {/* Selos de auditoria da tríade */}
          <div className="grid gap-3 md:grid-cols-3">
            <AuditCheckCard
              ok={triadAudit.scheduledDays >= triadAudit.targetDays}
              title="Cobertura Anual Completa"
              value={`${triadAudit.scheduledDays} / ${triadAudit.targetDays} dias`}
              description="Tríade verificada (Curiosidade + Estudo + Oração) pronta para todos os dias do ano."
            />
            <AuditCheckCard
              ok={
                triadAudit.duplicateCuriosities === 0 &&
                triadAudit.duplicateStudies === 0
              }
              title="Ausência de Repetições"
              value={
                triadAudit.duplicateCuriosities === 0 &&
                triadAudit.duplicateStudies === 0
                  ? "0 repetições"
                  : `${triadAudit.duplicateCuriosities + triadAudit.duplicateStudies} alerta(s)`
              }
              description="Nenhuma curiosidade ou estudo se repete ao longo do ciclo anual de 365 dias."
            />
            <AuditCheckCard
              ok={triadAudit.tierDItemsInTriad === 0}
              title="Exclusão de Categoria D"
              value={`${triadAudit.tierDItemsInTriad} itens Tier D`}
              description="Verificação automática de que nenhuma obra em quarentena doutrinária entra na formação diária."
            />
          </div>

          {/* Próximas 14 publicações da tríade */}
          <div className="veritas-surface overflow-hidden rounded-2xl">
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b px-5 py-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <div>
                <h2 className="font-editorial text-2xl font-semibold">
                  Próximas 14 Publicações da Tríade Diária
                </h2>
                <p
                  className="text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Amostra direta da agenda verificada (`annual-plan.json` ·
                  gerado em {triadAudit.generatedAt}).
                </p>
              </div>
              <Link
                href="/inicio"
                className="veritas-btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
              >
                Abrir Formação de Hoje
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr
                    className="border-b uppercase tracking-wider"
                    style={{
                      borderColor: "var(--color-border)",
                      backgroundColor: "var(--color-background)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    <th className="px-4 py-3 font-semibold">Dia</th>
                    <th className="px-4 py-3 font-semibold">Curiosidade</th>
                    <th className="px-4 py-3 font-semibold">
                      Estudo &amp; Meditação
                    </th>
                    <th className="px-4 py-3 font-semibold">Oração do Dia</th>
                  </tr>
                </thead>
                <tbody>
                  {telemetry.upcomingPreview.map((row) => (
                    <tr
                      key={row.day}
                      className="border-b last:border-b-0"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <td className="px-4 py-3 font-semibold whitespace-nowrap">
                        <span className="veritas-liturgical-badge rounded px-2 py-0.5">
                          Dia {String(row.day).padStart(2, "0")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{row.curiosityTitle}</p>
                        <p
                          className="font-mono text-[11px]"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {row.curiosityId}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{row.studyTitle}</p>
                        <p
                          className="font-mono text-[11px]"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {row.studyId}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium">{row.prayerTitle}</p>
                        <p
                          className="font-mono text-[11px]"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {row.prayerId}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* ====================================================================
          ABA 2: REVISÃO EDITORIAL (CATEGORIA D)
         ==================================================================== */}
      {activeTab === "editorial" && (
        <section
          aria-label="Revisão Editorial Categoria D"
          className="space-y-4"
        >
          {/* Justificativa de quarentena doutrinária */}
          <div
            className="veritas-surface flex items-start gap-3 rounded-xl p-4"
            style={{ borderColor: "var(--color-liturgical-border)" }}
          >
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <div className="space-y-1 text-xs sm:text-sm">
              <p className="font-semibold">
                Justificativa de Quarentena Doutrinária (Categoria D)
              </p>
              <p
                className="leading-relaxed"
                style={{ color: "var(--color-text-muted)" }}
              >
                Obras classificadas como <strong>Categoria D</strong> (textos
                polêmicos, apócrifos, edições sem verificação de autoridade
                eclesiástica ou materiais que exigem contextualização histórica
                e pastoral) são retidas automaticamente em{" "}
                <code>pending_review</code> e mantidas fora da Formação Diária
                normativa.{" "}
                {isLocalInspectionMode
                  ? "No modo local sem Supabase, as mudanças de estado abaixo são simuladas em memória e prontas para persistência via políticas RLS de administrador ao conectar o banco."
                  : "Conectado como administrador: alterações são enviadas com verificação RLS para o esquema veritas_content."}
              </p>
            </div>
          </div>

          {editorialFeedback && (
            <div
              role="status"
              className="veritas-liturgical-badge rounded-xl px-4 py-3 text-xs"
            >
              {editorialFeedback}
            </div>
          )}

          {telemetry.tierDPendingReview.length === 0 ? (
            <div className="veritas-surface rounded-xl p-8 text-center text-sm">
              Nenhum documento Categoria D pendente de revisão.
            </div>
          ) : (
            <div className="space-y-3">
              {telemetry.tierDPendingReview.map((doc) => {
                const currentStatus =
                  editorialStatuses[doc.doc_id] ?? "pending_review";
                const isSaving = savingDocId === doc.doc_id;
                return (
                  <article
                    key={doc.doc_id}
                    className="veritas-surface rounded-xl p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-semibold">
                            Categoria D
                          </span>
                          <span className="font-mono" style={{ color: "var(--color-text-muted)" }}>
                            {doc.doc_id}
                          </span>
                          <span style={{ color: "var(--color-text-muted)" }}>
                            · {doc.primary_category}
                          </span>
                          <span style={{ color: "var(--color-text-muted)" }}>
                            · {doc.language.toUpperCase()}
                          </span>
                          {doc.page_count && (
                            <span style={{ color: "var(--color-text-muted)" }}>
                              · {doc.page_count} pp.
                            </span>
                          )}
                        </div>
                        <h3 className="font-editorial mt-1.5 text-xl font-semibold">
                          <Link
                            href={`/biblioteca/${doc.doc_id}`}
                            className="hover:underline"
                          >
                            {doc.title}
                          </Link>
                        </h3>
                        <p
                          className="mt-0.5 text-xs"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          Autor: {doc.author} · Qualidade do texto:{" "}
                          {doc.extracted_text_quality} · Direitos:{" "}
                          {doc.copyright_status}
                        </p>
                      </div>

                      <div className="flex flex-col gap-2 sm:flex-row sm:items-center lg:shrink-0">
                        <label
                          htmlFor={`status-${doc.doc_id}`}
                          className="sr-only"
                        >
                          Estado editorial de {doc.title}
                        </label>
                        <select
                          id={`status-${doc.doc_id}`}
                          value={currentStatus}
                          disabled={isSaving}
                          onChange={(e) =>
                            handleStatusChange(
                              doc.doc_id,
                              e.target.value as EditorialStatus
                            )
                          }
                          className="veritas-surface rounded-lg px-3 py-2 text-xs font-medium"
                        >
                          <option value="pending_review">
                            Retido (pending_review)
                          </option>
                          <option value="draft">Rascunho (draft)</option>
                          <option value="approved">
                            Aprovado c/ nota (approved)
                          </option>
                          <option value="archived">Arquivado (archived)</option>
                        </select>
                        <Link
                          href={`/biblioteca/${doc.doc_id}`}
                          className="veritas-btn-secondary rounded-lg px-3 py-2 text-center text-xs font-medium"
                        >
                          Inspecionar obra
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
              {telemetry.tierCounts.D > telemetry.tierDPendingReview.length && (
                <p
                  className="text-center text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Exibindo os primeiros {telemetry.tierDPendingReview.length} de{" "}
                  {telemetry.tierCounts.D} documentos Categoria D catalogados.
                </p>
              )}
            </div>
          )}
        </section>
      )}

      {/* ====================================================================
          ABA 3: LACUNAS E GOVERNANÇA
         ==================================================================== */}
      {activeTab === "avatars" && adminUser?.role === "admin" && <AvatarManagement />}
      {activeTab === "governance" && (
        <section
          aria-label="Lacunas documentadas e governança"
          className="space-y-5"
        >
          <div className="grid gap-4 md:grid-cols-2">
            {governanceGaps.map((gap) => (
              <article
                key={gap.title}
                className="veritas-surface rounded-xl p-5"
              >
                <span className="veritas-liturgical-badge rounded px-2 py-0.5 text-[11px] font-medium">
                  {gap.severity}
                </span>
                <h3 className="font-editorial mt-2 text-xl font-semibold">
                  {gap.title}
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {gap.summary}
                </p>
                <p className="mt-3 text-xs font-medium">
                  Diretriz: <span className="font-normal">{gap.action}</span>
                </p>
              </article>
            ))}
          </div>

          {/* Instruções seguras do script npm run import:dry-run */}
          <div className="veritas-surface rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <Terminal
                className="h-5 w-5"
                style={{ color: "var(--color-liturgical)" }}
              />
              <h2 className="font-editorial text-2xl font-semibold">
                Pipeline Seguro de Validação e Importação para Supabase
              </h2>
            </div>
            <p
              className="mt-1.5 text-xs leading-relaxed sm:text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Antes de popular um banco Supabase de produção ou homologação,
              execute sempre a validação integral dos dados e a simulação a seco
              (<code>dry-run</code>) a partir do diretório{" "}
              <code>veritas-app/</code>:
            </p>

            <div className="mt-4 space-y-3">
              <div
                className="rounded-xl border p-4 font-mono text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p style={{ color: "var(--color-text-muted)" }}>
                  # 1. Validar integridade dos 655 documentos, 365 dias da
                  tríade e ausência de caminhos locais vazados
                </p>
                <p className="mt-1 font-semibold">npm run import:validate</p>
                <p
                  className="mt-3"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  # 2. Simular a importação completa sem gravar no banco
                  (idempotente e seguro)
                </p>
                <p className="mt-1 font-semibold">npm run import:dry-run</p>
              </div>

              <div
                className="rounded-xl border p-4 text-xs leading-relaxed"
                style={{
                  borderColor: "var(--color-liturgical-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p className="flex items-center gap-1.5 font-semibold">
                  <Lock
                    className="h-3.5 w-3.5"
                    style={{ color: "var(--color-liturgical)" }}
                  />
                  <span>Regras obrigatórias de segurança na publicação</span>
                </p>
                <ul
                  className="mt-2 list-disc space-y-1 pl-5"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  <li>
                    Nunca expor <code>SUPABASE_SERVICE_ROLE_KEY</code> em
                    variáveis <code>NEXT_PUBLIC_*</code> ou no código cliente.
                  </li>
                  <li>
                    Aplicar as migrações SQL e políticas Row Level Security
                    (RLS) nos esquemas <code>veritas_content</code> e{" "}
                    <code>veritas_user</code> antes da carga real.
                  </li>
                  <li>
                    Nunca incluir <code>veritas-research/cache/</code> nem PDFs
                    protegidos por direitos autorais no repositório ou no
                    storage público.
                  </li>
                  <li>
                    Manter o Exame de Consciência (Confessio) estritamente sem
                    tabelas de persistência no banco de dados.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function KpiCard({
  label,
  value,
  detail,
  icon,
}: {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="veritas-surface rounded-xl p-4">
      <div className="flex items-center justify-between gap-2">
        <p
          className="text-xs font-medium tracking-wide uppercase"
          style={{ color: "var(--color-text-muted)" }}
        >
          {label}
        </p>
        <span style={{ color: "var(--color-liturgical)" }}>{icon}</span>
      </div>
      <p className="font-editorial mt-2 text-3xl font-semibold">{value}</p>
      <p
        className="mt-1 text-xs leading-snug"
        style={{ color: "var(--color-text-muted)" }}
      >
        {detail}
      </p>
    </div>
  );
}

function AuditCheckCard({
  ok,
  title,
  value,
  description,
}: {
  ok: boolean;
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="veritas-surface rounded-xl p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold">{title}</span>
        {ok ? (
          <CheckCircle2
            className="h-4 w-4 shrink-0"
            style={{ color: "var(--color-liturgical)" }}
          />
        ) : (
          <AlertTriangle
            className="h-4 w-4 shrink-0"
            style={{ color: "#a12626" }}
          />
        )}
      </div>
      <p
        className={cn("font-editorial mt-1.5 text-2xl font-semibold")}
        style={{ color: ok ? "var(--color-text)" : "#a12626" }}
      >
        {value}
      </p>
      <p
        className="mt-1 text-xs leading-relaxed"
        style={{ color: "var(--color-text-muted)" }}
      >
        {description}
      </p>
    </div>
  );
}
