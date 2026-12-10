import React from "react";
import type { Metadata } from "next";
import {
  getAllSaints,
  getSaintOfTheDay,
} from "@/repositories/research-repository";
import { getDatePartsInTimezone, getDayOfYear } from "@/lib/utils";
import { SaintsCatalogClient } from "@/features/saints/saints-catalog-client";

export const metadata: Metadata = {
  title: "Santos da Igreja",
  description:
    "Enciclopédia católica de Santos Canonizados, Doutores e Padres da Igreja, Beatos, Veneráveis, Servos de Deus e escritores eclesiásticos antigos.",
};

export const dynamic = "force-dynamic";

export default async function SantosPage() {
  const tz = process.env.APP_TIMEZONE || "America/Fortaleza";
  const today = getDatePartsInTimezone(new Date(), tz);
  const dayOfYear = getDayOfYear(today.year, today.month, today.day);

  const saints = getAllSaints();
  const saintOfTheDay = getSaintOfTheDay(today.month, today.day, dayOfYear);

  const monthsPt = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
  ];
  const todayFormatted = `${today.day} de ${monthsPt[today.month - 1]}`;

  return (
    <SaintsCatalogClient
      saints={saints}
      saintOfTheDay={saintOfTheDay}
      todayFormatted={todayFormatted}
    />
  );
}
