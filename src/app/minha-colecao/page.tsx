import React from "react";
import {
  getCatechismPlans,
  getNovenas,
} from "@/repositories/research-repository";
import { CollectionClient } from "@/features/collection/collection-client";

export const metadata = {
  title: "Minha Coleção",
  description:
    "Favoritos, livros em leitura, histórico de formação diária, planos de catecismo, novenas acompanhadas e trilhas personalizadas.",
};

export default function MinhaColecaoPage() {
  const plansMeta = getCatechismPlans().map((p) => ({
    planId: p.plan_id,
    catechismId: p.catechism_id,
    title: p.title,
    totalDays: p.total_days,
  }));

  const novenasMeta = getNovenas().map((n) => ({
    novenaId: n.novena_id,
    title: n.title,
    author: n.author,
    liturgicalPeriod: n.liturgical_period,
    totalDays: n.days.length || 9,
  }));

  return (
    <CollectionClient plansMeta={plansMeta} novenasMeta={novenasMeta} />
  );
}
