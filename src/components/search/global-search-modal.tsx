"use client";

import { SaintAvatar } from "@/components/ui/user-avatar";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Search, X } from "lucide-react";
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-16 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Busca global no Veritas"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-sm border shadow-xl"
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        <div
          className="flex items-center gap-3 border-b px-5 py-4"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <Search
            className="h-4 w-4 shrink-0 opacity-70"
            strokeWidth={1.5}
            style={{ color: "var(--color-liturgical)" }}
          />
          <input
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar obras, santos, estudos, curiosidades, orações e catecismos..."
            className="w-full bg-transparent text-sm outline-none sm:text-[15px]"
            style={{ color: "var(--color-text)" }}
            aria-label="Termo de busca global"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin opacity-50" />}
          <button
            type="button"
            onClick={onClose}
            className="p-1 opacity-60 transition-opacity hover:opacity-100"
            aria-label="Fechar busca"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Filtros de catálogo por aba minimalista (sem pills pesadas) */}
        <div
          className="flex flex-wrap gap-x-4 gap-y-1 border-b px-5 py-2.5"
          style={{ borderColor: "var(--color-hairline)" }}
        >
          {TYPE_FILTERS.map((f) => {
            const active = type === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setType(f.key)}
                className="border-b py-1 text-xs transition-colors"
                style={{
                  borderColor: active
                    ? "var(--color-liturgical)"
                    : "transparent",
                  color: active
                    ? "var(--color-liturgical)"
                    : "var(--color-text-muted)",
                  fontWeight: active ? 500 : 400,
                }}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-5 py-3">
          {!query.trim() ? (
            <div
              className="py-10 text-center text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              <p
                className="font-editorial text-2xl font-normal"
                style={{ color: "var(--color-text)" }}
              >
                Índice Geral do Acervo
              </p>
              <p className="mt-2 leading-relaxed">
                Experimente pesquisar por &ldquo;Eucaristia&rdquo;, &ldquo;Santo
                Agostinho&rdquo;, &ldquo;Rosário&rdquo;, &ldquo;Catecismo
                Romano&rdquo; ou &ldquo;Anchieta&rdquo;.
              </p>
            </div>
          ) : loading && results.length === 0 ? (
            <div
              className="py-10 text-center text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Consultando catálogo...
            </div>
          ) : results.length === 0 ? (
            <div
              className="py-10 text-center text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Nenhum registro encontrado para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul
              className="divide-y"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              {results.map((item) => (
                <li
                  key={`${item.type}-${item.id}`}
                  style={{ borderColor: "var(--color-hairline)" }}
                >
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className="group flex items-baseline justify-between gap-4 py-3 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <span
                        className="text-[10px] tracking-[0.14em] uppercase"
                        style={{ color: "var(--color-liturgical)" }}
                      >
                        {item.badge}
                      </span>
                      <p className="font-editorial mt-0.5 flex items-center gap-2 text-lg font-medium leading-snug transition-colors group-hover:text-[var(--color-liturgical)]">
                        {item.type === "saint" && <SaintAvatar saintId={item.id} size={32} />}
                        {item.title}
                      </p>
                      {item.excerpt && (
                        <p
                          className="mt-0.5 line-clamp-1 text-xs"
                          style={{ color: "var(--color-text-muted)" }}
                        >
                          {item.excerpt}
                        </p>
                      )}
                    </div>
                    <ArrowRight
                      className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-70"
                      strokeWidth={1.5}
                    />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {query.trim() && (
          <div
            className="flex items-center justify-between border-t px-5 py-3 text-xs"
            style={{
              borderColor: "var(--color-hairline)",
              color: "var(--color-text-muted)",
            }}
          >
            <span>
              {total} {total === 1 ? "registro encontrado" : "registros encontrados"}
            </span>
            <button
              type="button"
              onClick={() => {
                onClose();
                router.push(
                  `/busca?q=${encodeURIComponent(query.trim())}&type=${encodeURIComponent(type)}`
                );
              }}
              className="veritas-editorial-link text-xs"
            >
              Ver catálogo completo →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
