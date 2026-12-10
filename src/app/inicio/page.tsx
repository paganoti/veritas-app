import React from "react";
import {
  getRecentDailyFormationsHistory,
  resolveDailyFormation,
} from "@/services/daily-formation";
import { resolveDailyLiturgy } from "@/services/daily-liturgy";
import { getMonthlySacredArt } from "@/services/monthly-sacred-art";
import { getDatePartsInTimezone, parseIsoDateParts } from "@/lib/utils";
import { DailyFormationView } from "@/features/daily-formation/daily-formation-view";

export const dynamic = "force-dynamic";

export default async function InicioPage({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const params = await searchParams;
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";
  const todayIso = getDatePartsInTimezone(new Date(), tz).iso;
  const targetDate = params.data || todayIso;

  const bundle = resolveDailyFormation(targetDate, tz);
  const history = getRecentDailyFormationsHistory(todayIso, 6);
  const dailyLiturgy = resolveDailyLiturgy(bundle.dateIso, tz);
  const dateParts = parseIsoDateParts(bundle.dateIso);
  const monthlyArt = getMonthlySacredArt(dateParts?.month ?? 12);

  return (
    <DailyFormationView
      bundle={bundle}
      history={history}
      isToday={bundle.dateIso === todayIso}
      dailyLiturgy={dailyLiturgy}
      monthlyArt={monthlyArt}
    />
  );
}
