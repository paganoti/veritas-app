"use client";

import React from "react";
import { Bookmark, Check } from "lucide-react";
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
      data-selected={saved ? "true" : "false"}
      className={cn(
        "veritas-option-btn inline-flex items-center justify-center gap-1.5 text-xs font-medium",
        compact ? "min-h-[38px] rounded-lg px-3 py-1.5" : "min-h-[44px] px-4 py-2"
      )}
      style={{
        color: saved ? "var(--color-liturgical)" : "var(--color-text)",
      }}
    >
      <Bookmark
        className={cn("h-3.5 w-3.5 shrink-0", saved && "fill-current")}
        strokeWidth={1.75}
      />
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
      data-selected={done ? "true" : "false"}
      className="veritas-option-btn inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
      style={{
        color: done ? "var(--color-liturgical)" : "var(--color-text-muted)",
      }}
    >
      <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
      <span>{done ? labelDone : labelPending}</span>
    </button>
  );
}
