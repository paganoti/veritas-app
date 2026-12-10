import { SaintAvatar } from "@/components/ui/user-avatar";
import React from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { globalSearch } from "@/repositories/research-repository";

export const metadata = {
  title: "Busca Global",
};

export default async function BuscaPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; type?: string; page?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  const type = params.type ?? "all";
  const page = Number(params.page ?? 1) || 1;
  const data = q
    ? globalSearch({ q, type, page, pageSize: 20 })
    : { results: [], total: 0, page: 1, pageSize: 20, totalPages: 1, countsByType: {} };

  const typeLabels: Record<string, string> = {
    all: "Todos",
    document: "Biblioteca",
    saint: "Santos",
    prayer: "Orações",
    catechism: "Catecismos",
    subject: "Árvore",
    apologetics: "Apologética",
    curiosity: "Curiosidades",
    study: "Estudos",
    study_path: "Trilhas",
  };

  return (
    <div className="space-y-6">
      <div>
        <p
          className="font-ceremonial text-xs tracking-[0.2em] uppercase"
          style={{ color: "var(--color-liturgical)" }}
        >
          Busca Unificada
        </p>
        <h1 className="font-editorial mt-1 text-3xl font-semibold sm:text-4xl">
          Pesquisar no Acervo Veritas
        </h1>
      </div>

      <form action="/busca" method="get" className="veritas-surface flex gap-2 rounded-xl p-3">
        <div className="flex flex-1 items-center gap-2 px-2">
          <Search className="h-4 w-4 opacity-60" />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Digite um tema, santo, livro, catecismo ou oração..."
            className="w-full bg-transparent text-sm outline-none"
            aria-label="Pesquisar no acervo"
          />
        </div>
        <button
          type="submit"
          className="veritas-btn-primary rounded-lg px-4 py-2 text-xs font-medium"
        >
          Buscar
        </button>
      </form>

      {q && (
        <>
          <div className="flex flex-wrap gap-2">
            {Object.entries(typeLabels).map(([key, label]) => {
              const count =
                key === "all"
                  ? Object.values(data.countsByType).reduce((a, b) => a + b, 0)
                  : data.countsByType[key] ?? 0;
              if (key !== "all" && count === 0) return null;
              const active = type === key;
              return (
                <Link
                  key={key}
                  href={`/busca?q=${encodeURIComponent(q)}&type=${key}`}
                  className="rounded-full px-3 py-1 text-xs font-medium"
                  style={{
                    backgroundColor: active
                      ? "var(--color-liturgical)"
                      : "var(--color-surface)",
                    color: active
                      ? "var(--color-liturgical-on)"
                      : "var(--color-text-muted)",
                    border: "1px solid var(--color-border)",
                  }}
                >
                  {label} ({count})
                </Link>
              );
            })}
          </div>

          {data.results.length === 0 ? (
            <div className="veritas-surface rounded-xl p-8 text-center text-sm" style={{ color: "var(--color-text-muted)" }}>
              Nenhum resultado encontrado para &ldquo;{q}&rdquo;.
            </div>
          ) : (
            <div className="space-y-3">
              {data.results.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  href={item.href}
                  className="veritas-surface block rounded-xl p-4 transition-colors hover:border-[var(--color-liturgical)]"
                >
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-medium">
                      {item.typeLabel}
                    </span>
                    {item.badge && (
                      <span style={{ color: "var(--color-text-muted)" }}>
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <h2 className="font-editorial mt-2 flex items-center gap-2 text-xl font-semibold">
                    {item.type === "saint" && <SaintAvatar saintId={item.id} size={40} />}
                    {item.title}
                  </h2>
                  <p
                    className="mt-1 text-sm"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {item.excerpt}
                  </p>
                </Link>
              ))}

              {data.totalPages > 1 && (
                <div className="flex items-center justify-between pt-4 text-xs">
                  <span>
                    Página {data.page} de {data.totalPages} ({data.total} resultados)
                  </span>
                  <div className="flex gap-2">
                    {data.page > 1 && (
                      <Link
                        href={`/busca?q=${encodeURIComponent(q)}&type=${type}&page=${data.page - 1}`}
                        className="veritas-btn-secondary rounded-lg px-3 py-1.5"
                      >
                        Anterior
                      </Link>
                    )}
                    {data.page < data.totalPages && (
                      <Link
                        href={`/busca?q=${encodeURIComponent(q)}&type=${type}&page=${data.page + 1}`}
                        className="veritas-btn-secondary rounded-lg px-3 py-1.5"
                      >
                        Próxima
                      </Link>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
