import type { Metadata } from "next";
import React from "react";
import { loadLiturgyReader } from "@/services/liturgy-reader";
import {
  getDatePartsInTimezone,
  parseIsoDateParts,
  shiftIsoDate,
} from "@/lib/utils";
import { LiturgyReader } from "@/features/liturgy/liturgy-reader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Leituras da Missa · Liturgia Diária",
  description:
    "Leia as passagens bíblicas da Missa do dia, com salmo, Evangelho e reflexão.",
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

  const content = await loadLiturgyReader(targetIso, tz);
  const { bundle } = content;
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
    <LiturgyReader
      content={content}
      todayIso={todayIso}
      weekDays={weekDays}
    />
  );
}
