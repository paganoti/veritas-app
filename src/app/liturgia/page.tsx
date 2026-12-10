import type { Metadata } from "next";
import React from "react";
import { resolveDailyLiturgy } from "@/services/daily-liturgy";
import {
  getDatePartsInTimezone,
  parseIsoDateParts,
  shiftIsoDate,
} from "@/lib/utils";
import { LiturgyReaderClient } from "@/features/liturgy/liturgy-reader-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leituras da Missa · Liturgia Diária",
  description:
    "Acompanhe o calendário litúrgico brasileiro (CNBB), celebrações, cores litúrgicas e referências das leituras diárias da Santa Missa.",
};

const WEEKDAY_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default async function LiturgiaPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const params = await searchParams;
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";
  const todayIso = getDatePartsInTimezone(new Date(), tz).iso;
  const targetIso =
    params.data && parseIsoDateParts(params.data) ? params.data : todayIso;

  const bundle = resolveDailyLiturgy(targetIso, tz);
  const selectedParts = parseIsoDateParts(bundle.dateIso)!;

  // Constrói faixa horizontal de 7 dias (Dom..Sáb) contendo a data selecionada
  const sundayIso = shiftIsoDate(bundle.dateIso, -selectedParts.weekday);
  const weekDays = Array.from({ length: 7 }).map((_, offset) => {
    const iso = shiftIsoDate(sundayIso, offset);
    const p = parseIsoDateParts(iso)!;
    return {
      dateIso: iso,
      weekdayShort: WEEKDAY_SHORT[p.weekday] ?? "Dom",
      dayNumber: p.day,
      isSelected: iso === bundle.dateIso,
      isToday: iso === todayIso,
    };
  });

  return (
    <LiturgyReaderClient
      bundle={bundle}
      todayIso={todayIso}
      weekDays={weekDays}
    />
  );
}
