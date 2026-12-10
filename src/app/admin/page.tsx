import React from "react";
import Link from "next/link";
import { ShieldAlert, ArrowLeft, LogIn } from "lucide-react";
import { getCurrentUserContext } from "@/lib/supabase/server";
import {
  getAdminQualityTelemetry,
  getAllCuriosities,
  getAllDailyPrayers,
  getAllStudies,
  getAnnualPlan,
  getDocumentByCode,
} from "@/repositories/research-repository";
import {
  AdminDashboardClient,
  type AdminTriadAudit,
} from "@/features/admin/admin-dashboard-client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Painel Administrativo",
  description:
    "Telemetria de qualidade do acervo, publicações diárias, revisão editorial Categoria D e governança do Veritas.",
};

function computeTriadAudit(): AdminTriadAudit {
  const plan = getAnnualPlan();
  const schedule = plan.verified_triad_schedule;
  const studiesById = new Map(getAllStudies().map((s) => [s.study_id, s]));
  const curiositiesById = new Map(
    getAllCuriosities().map((c) => [c.curiosity_id, c])
  );
  const prayersById = new Map(
    getAllDailyPrayers().map((p) => [p.daily_prayer_id, p])
  );

  const seenCuriosities = new Set<string>();
  const seenStudies = new Set<string>();
  let duplicateCuriosities = 0;
  let duplicateStudies = 0;
  let tierDItemsInTriad = 0;

  for (const entry of schedule) {
    if (seenCuriosities.has(entry.curiosity_id)) {
      duplicateCuriosities += 1;
    } else {
      seenCuriosities.add(entry.curiosity_id);
    }

    if (seenStudies.has(entry.study_id)) {
      duplicateStudies += 1;
    } else {
      seenStudies.add(entry.study_id);
    }

    const study = studiesById.get(entry.study_id);
    if (study?.primary_source_authority_tier === "D") {
      tierDItemsInTriad += 1;
    }

    const cur = curiositiesById.get(entry.curiosity_id);
    if (cur) {
      const curDoc = getDocumentByCode(cur.source_doc_id);
      if (curDoc?.authority_tier === "D") {
        tierDItemsInTriad += 1;
      }
    }

    const pr = prayersById.get(entry.daily_prayer_id);
    if (pr) {
      const prDoc = getDocumentByCode(pr.source_doc_id);
      if (prDoc?.authority_tier === "D") {
        tierDItemsInTriad += 1;
      }
    }
  }

  return {
    targetDays: plan.target_days || 365,
    scheduledDays: schedule.length,
    duplicateCuriosities,
    duplicateStudies,
    tierDItemsInTriad,
    generatedAt: plan.generated_at,
  };
}

export default async function AdminPage() {
  const authCtx = await getCurrentUserContext();

  // Proteção server-side estrita quando Supabase estiver configurado:
  // não carrega nem serializa nenhuma métrica administrativa para não-admins.
  if (authCtx.configured && authCtx.user?.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl py-12">
        <section
          aria-labelledby="restricted-heading"
          className="veritas-surface rounded-2xl p-8 text-center"
        >
          <div
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full"
            style={{
              backgroundColor: "var(--color-liturgical-soft)",
              color: "var(--color-liturgical)",
            }}
          >
            <ShieldAlert className="h-6 w-6" />
          </div>
          <p
            className="font-ceremonial mt-4 text-xs tracking-[0.2em] uppercase"
            style={{ color: "var(--color-liturgical)" }}
          >
            Erro 403 · Acesso Restrito
          </p>
          <h1
            id="restricted-heading"
            className="font-editorial mt-2 text-3xl font-semibold"
          >
            Área Restrita à Administração Editorial
          </h1>
          <p
            className="mt-3 text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            {authCtx.authenticated
              ? "Sua conta está autenticada, mas não possui permissão de administrador (role: admin) para acessar o painel de governança e revisão editorial."
              : "É necessário autenticar-se com uma conta administrativa autorizada para acessar o painel de governança do Veritas."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/inicio"
              className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Voltar ao Início</span>
            </Link>
            {!authCtx.authenticated && (
              <Link
                href="/auth/login"
                className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-medium"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Entrar como administrador</span>
              </Link>
            )}
          </div>
        </section>
      </div>
    );
  }

  const telemetry = getAdminQualityTelemetry();
  const triadAudit = computeTriadAudit();

  return (
    <AdminDashboardClient
      telemetry={telemetry}
      triadAudit={triadAudit}
      isLocalInspectionMode={!authCtx.configured}
      adminUser={authCtx.user}
    />
  );
}
