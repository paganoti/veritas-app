import React from "react";
import type { Metadata } from "next";
import {
  getCatechismPlans,
  getCatechisms,
} from "@/repositories/research-repository";
import { getDatePartsInTimezone } from "@/lib/utils";
import {
  Catechism365Client,
  type PlanCatechismMeta,
} from "@/features/catechisms/catechism-365-client";

export const metadata: Metadata = {
  title: "Catecismo em 365 Dias — Planos de Leitura · Veritas",
  description:
    "Acompanhe planos estruturados de leitura diária do Catecismo da Igreja Católica (365 dias), Catecismo Romano (365 dias), Catecismo Maior de São Pio X (164 dias) e Compêndio de Teologia (130 dias).",
};

export default async function Catecismo365DiasPage({
  searchParams,
}: {
  searchParams: Promise<{ plano?: string; dia?: string }>;
}) {
  const params = await searchParams;
  const plans = getCatechismPlans();
  const catechisms = getCatechisms();

  // Ordena com CIC 365 em primeiro lugar
  const preferredOrder = [
    "PLAN-CIC-365",
    "PLAN-ROMANO-365",
    "PLAN-PIOX-164",
    "PLAN-CAT-TOMAS",
  ];
  const sortedPlans = [...plans].sort((a, b) => {
    const ia = preferredOrder.indexOf(a.plan_id);
    const ib = preferredOrder.indexOf(b.plan_id);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  const catechismMeta: Record<string, PlanCatechismMeta> = {};
  for (const cat of catechisms) {
    catechismMeta[cat.catechism_id] = {
      catechism_id: cat.catechism_id,
      doc_id: cat.doc_id,
      title: cat.title,
      author: cat.author,
      authority_tier: cat.authority_tier,
      page_count: cat.page_count,
    };
  }

  const parsedDay = params.dia ? Number(params.dia) : undefined;
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";
  const todayIso = getDatePartsInTimezone(new Date(), tz).iso;

  return (
    <Catechism365Client
      plans={sortedPlans}
      catechismMeta={catechismMeta}
      todayIso={todayIso}
      initialPlanId={params.plano}
      initialDay={
        parsedDay && Number.isFinite(parsedDay) ? Math.floor(parsedDay) : undefined
      }
    />
  );
}
