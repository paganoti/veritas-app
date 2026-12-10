import React from "react";
import {
  getRecentDailyFormationsHistory,
  resolveDailyFormation,
} from "@/services/daily-formation";
import { getDatePartsInTimezone } from "@/lib/utils";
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

  return (
    <DailyFormationView
      bundle={bundle}
      history={history}
      isToday={bundle.dateIso === todayIso}
    />
  );
}
