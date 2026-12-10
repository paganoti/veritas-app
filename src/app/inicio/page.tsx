import React from "react";
import {
  getAllPrayersCatalog,
  getSaintForFeastDay,
} from "@/repositories/research-repository";
import { resolveDailyFormation } from "@/services/daily-formation";
import { resolveDailyLiturgy } from "@/services/daily-liturgy";
import { getDatePartsInTimezone, parseIsoDateParts } from "@/lib/utils";
import { DailyFormationView } from "@/features/daily-formation/daily-formation-view";

export const dynamic = "force-dynamic";

export default async function InicioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";
  const now = new Date();
  const todayIso = getDatePartsInTimezone(now, tz).iso;
  const initialHour = Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      hourCycle: "h23",
    }).format(now)
  );
  const targetDate = params.data ?? params.date;
  const bundle = resolveDailyFormation(
    typeof targetDate === "string" ? targetDate : todayIso,
    tz
  );
  const dateParts = parseIsoDateParts(bundle.dateIso);
  const dailyLiturgy = resolveDailyLiturgy(bundle.dateIso, tz);
  const feastSaint = dateParts
    ? getSaintForFeastDay(dateParts.month, dateParts.day)
    : null;
  const catalogPrayer = getAllPrayersCatalog().find(
    (prayer) => prayer.prayer_id === bundle.dailyPrayer.prayer_ref_id
  );
  const pillar = typeof params.pilar === "string" ? params.pilar : undefined;

  return (
    <DailyFormationView
      key={`${bundle.dateIso}:${pillar ?? ""}`}
      bundle={bundle}
      initialHour={initialHour}
      isToday={bundle.dateIso === todayIso}
      dailyLiturgy={dailyLiturgy}
      feastSaint={feastSaint}
      catalogPrayer={catalogPrayer}
      initialPillar={pillar}
    />
  );
}
