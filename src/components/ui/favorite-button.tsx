"use client";

import React from "react";
import { Bookmark, CheckCircle2 } from "lucide-react";
import type { FavoriteEntityType } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { cn } from "@/lib/utils";

export function FavoriteButton({
  entityType,
  entityCode,
  title,
  href,
  subtitle,
  compact = false,
}: {
  entityType: FavoriteEntityType;
  entityCode: string;
  title: string;
  href: string;
  subtitle?: string;
  compact?: boolean;
}) {
  const { isFavorite, toggleFavorite } = useVeritas();
  const saved = isFavorite(entityType, entityCode);

  return (
    <button
      type="button"
      onClick={() =>
        toggleFavorite({ entityType, entityCode, title, href, subtitle })
      }
      aria-pressed={saved}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium transition-colors",
        compact ? "px-2.5 py-1.5" : "px-3 py-1.5"
      )}
      style={
        saved
          ? {
              backgroundColor: "var(--color-liturgical-soft)",
              borderColor: "var(--color-liturgical)",
              color: "var(--color-liturgical)",
            }
          : {
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }
      }
    >
      <Bookmark className={cn("h-3.5 w-3.5", saved && "fill-current")} />
      <span>{saved ? "Salvo na coleção" : "Favoritar"}</span>
    </button>
  );
}

export function CompletionToggleButton({
  completionKey,
  labelPending = "Marcar como lido",
  labelDone = "Concluído",
}: {
  completionKey: string;
  labelPending?: string;
  labelDone?: string;
}) {
  const { isCompleted, toggleCompleted } = useVeritas();
  const done = isCompleted(completionKey);

  return (
    <button
      type="button"
      onClick={() => toggleCompleted(completionKey)}
      aria-pressed={done}
      className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
      style={
        done
          ? {
              backgroundColor: "var(--color-liturgical)",
              borderColor: "var(--color-liturgical)",
              color: "var(--color-liturgical-on)",
            }
          : {
              borderColor: "var(--color-border)",
              color: "var(--color-text)",
            }
      }
    >
      <CheckCircle2 className="h-3.5 w-3.5" />
      <span>{done ? labelDone : labelPending}</span>
    </button>
  );
}
