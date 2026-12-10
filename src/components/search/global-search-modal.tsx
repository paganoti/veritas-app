"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import type { SearchResultItem } from "@/types/veritas";

const TYPE_FILTERS = [
  { key: "all", label: "Tudo" },
  { key: "document", label: "Biblioteca" },
  { key: "saint", label: "Santos" },
  { key: "prayer", label: "Orações" },
  { key: "catechism", label: "Catecismos" },
  { key: "subject", label: "Árvore" },
  { key: "apologetics", label: "Apologética" },
  { key: "curiosity", label: "Curiosidades" },
  { key: "study", label: "Estudos" },
];

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setTotal(0);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&type=${encodeURIComponent(type)}&pageSize=12`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          setResults(data.results ?? []);
          setTotal(data.total ?? 0);
        }
      } catch {
        // Ignora abort
      } finally {
        setLoading(false);
      }
    }, 240);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, type, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-16 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Busca global no Veritas"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="veritas-surface w-full max-w-2xl overflow-hidden rounded-xl shadow-2xl">
        <div
          className="flex items-center gap-3 border-b px-4 py-3.5"
          style={{ borderColor: "var(--color-border)" }}
        >
          <Search
            className="h-5 w-5 shrink-0"
            style={{ color: "var(--color-liturgical)" }}
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar em 655 obras, 365 estudos, 365 curiosidades, santos, orações e catecismos..."
            className="w-full bg-transparent text-sm outline-none sm:text-base"
            style={{ color: "var(--color-text)" }}
            aria-label="Termo de busca global"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin opacity-60" />}
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 hover:opacity-75"
            aria-label="Fechar busca"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          className="flex flex-wrap gap-1.5 border-b px-4 py-2.5"
          style={{ borderColor: "var(--color-border)" }}
        >
          {TYPE_FILTERS.map((f) => {
            const active = type === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setType(f.key)}
                className="rounded-full px-2.5 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: active
                    ? "var(--color-liturgical)"
                    : "var(--color-surface-elevated)",
                  color: active
                    ? "var(--color-liturgical-on)"
                    : "var(--color-text-muted)",
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() ? (
            <div
              className="px-4 py-8 text-center text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              <p className="font-editorial text-lg" style={{ color: "var(--color-text)" }}>
                Pesquise por doutrina, santos, livros, orações ou citações
              </p>
              <p className="mt-1">
                Exemplos: &ldquo;Eucaristia&rdquo;, &ldquo;Santo Agostinho&rdquo;, &ldquo;Rosário&rdquo;, &ldquo;Catecismo Romano&rdquo;, &ldquo;Anchieta&rdquo;.
              </p>
            </div>
          ) : loading && results.length === 0 ? (
            <div
              className="flex items-center justify-center gap-2 py-10 text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              Consultando a base de conhecimento...
            </div>
          ) : results.length === 0 ? (
            <div
              className="px-4 py-10 text-center text-sm"
              style={{ color: "var(--color-text-muted)" }}
            >
              Nenhum resultado encontrado para &ldquo;{query}&rdquo;. Tente outro termo ou remova o filtro de categoria.
            </div>
          ) : (
            <div className="space-y-1.5">
              <div
                className="flex items-center justify-between px-2 pb-1 text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                <span>{total} resultado(s) encontrado(s)</span>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(
                      `/busca?q=${encodeURIComponent(query.trim())}&type=${encodeURIComponent(type)}`
                    );
                  }}
                  className="underline hover:opacity-80"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Ver todos os resultados
                </button>
              </div>
              {results.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.href}
                  onClick={onClose}
                  className="block rounded-lg border border-transparent px-3 py-2.5 transition-colors hover:border-[var(--color-liturgical-border)] hover:bg-[var(--color-liturgical-soft)]"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="veritas-liturgical-badge rounded px-1.5 py-0.5 text-[11px] font-medium">
                      {item.typeLabel}
                    </span>
                    {item.badge && (
                      <span
                        className="text-[11px]"
                        style={{ color: "var(--color-text-muted)" }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium">{item.title}</p>
                  <p
                    className="mt-0.5 line-clamp-2 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {item.excerpt}
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
