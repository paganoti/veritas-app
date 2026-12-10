import type { Metadata } from "next";
import React from "react";
import { getExaminationFoundations } from "@/repositories/research-repository";
import { ExaminationClient } from "@/features/examination/examination-client";

export const metadata: Metadata = {
  title: "Exame de Consciência",
  description:
    "Preparação serena e privada para o Sacramento da Reconciliação, fundamentada no Catecismo da Igreja Católica e na tradição pastoral católica.",
};

export default function ExameDeConscienciaPage() {
  return <ExaminationClient foundations={getExaminationFoundations()} />;
}
