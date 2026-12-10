"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Crown,
  HeartHandshake,
  Home,
  Library,
  Menu,
  Moon,
  Network,
  Search,
  Settings,
  Shield,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import {
  CATHOLIC_AVATARS,
  NAVIGATION_GROUPS,
  type NavItemConfig,
} from "@/config/site";
import type { LiturgicalDayInfo } from "@/types/veritas";
import { useVeritas } from "@/components/providers/veritas-provider";
import { GlobalSearchModal } from "@/components/search/global-search-modal";
import { cn } from "@/lib/utils";

function NavIcon({
  name,
  className,
}: {
  name: NavItemConfig["icon"];
  className?: string;
}) {
  const props = { className, strokeWidth: 1.5 };
  switch (name) {
    case "home":
      return <Home {...props} />;
    case "heart-handshake":
      return <HeartHandshake {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "network":
      return <Network {...props} />;
    case "book-open":
      return <BookOpen {...props} />;
    case "shield":
      return <Shield {...props} />;
    case "library":
      return <Library {...props} />;
    case "crown":
      return <Crown {...props} />;
    case "bookmark":
      return <Bookmark {...props} />;
    case "settings":
      return <Settings {...props} />;
  }
}

export function AppShell({
  children,
  liturgy,
}: {
  children: React.ReactNode;
  liturgy: LiturgicalDayInfo;
}) {
  const pathname = usePathname();
  const { preferences, resolvedTheme, updatePreferences, authUser, focusMode, setFocusMode } =
    useVeritas();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Garante saída automática do modo de concentração ao trocar de rota
  useEffect(() => {
    if (!pathname.startsWith("/exame-de-consciencia") && focusMode) {
      setFocusMode(false);
    }
  }, [pathname, focusMode, setFocusMode]);

  // Atalho Ctrl+K / Cmd+K para busca global
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const currentAvatar =
    CATHOLIC_AVATARS.find((a) => a.avatar_code === preferences.avatarCode) ??
    CATHOLIC_AVATARS[0];

  const isActive = (href: string) => {
    if (href === "/inicio") {
      return pathname === "/" || pathname.startsWith("/inicio");
    }
    if (href === "/oracoes") {
      return pathname.startsWith("/oracoes") || pathname.startsWith("/rosario");
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-screen w-full overflow-x-clip">
      {/* Sidebar Desktop silenciosa, fina e integrada ao plano editorial (recolhida no modo de concentração) */}
      {!focusMode && (
      <aside
        aria-label="Navegação principal"
        className={cn(
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r transition-[width] duration-200 lg:flex",
          collapsed ? "w-[58px]" : "w-[216px]"
        )}
        style={{
          backgroundColor: "var(--color-background)",
          borderColor: "var(--color-hairline)",
        }}
      >
        {/* Marca editorial VERITAS */}
        <div
          className={cn(
            "flex h-16 items-center border-b",
            collapsed ? "justify-center px-2" : "justify-between px-5"
          )}
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <Link
            href="/inicio"
            className="flex min-w-0 items-center gap-2.5 overflow-hidden"
            aria-label="Veritas — Página inicial"
          >
            {collapsed ? (
              <span
                className="font-editorial text-lg font-medium tracking-[0.14em]"
                style={{ color: "var(--color-liturgical)" }}
              >
                V
              </span>
            ) : (
              <div className="min-w-0">
                <span className="font-editorial block text-[1.15rem] font-medium tracking-[0.26em]">
                  VERITAS
                </span>
                <span
                  className="mt-0.5 flex items-center gap-1.5 truncate text-[10px] tracking-[0.14em] uppercase"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  <span
                    className="h-1 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--color-liturgical)" }}
                  />
                  <span className="truncate">{liturgy.seasonName}</span>
                </span>
              </div>
            )}
          </Link>

          {!collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-1 opacity-45 transition-opacity hover:opacity-100"
              aria-label="Recolher barra lateral"
              title="Recolher menu"
            >
              <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          )}
        </div>

        {/* Botão discreto de expansão quando recolhida */}
        {collapsed && (
          <div className="flex justify-center pt-3">
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              className="p-1.5 opacity-45 transition-opacity hover:opacity-100"
              aria-label="Expandir barra lateral"
              title="Expandir menu"
            >
              <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        )}

        {/* Índice de salas / navegação silenciosa */}
        <nav
          className={cn(
            "flex-1 space-y-6 overflow-y-auto py-6",
            collapsed ? "px-1.5" : "px-4"
          )}
        >
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p
                  className="mb-2 px-2 text-[10px] font-medium tracking-[0.2em] uppercase opacity-70"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {group.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "group relative flex items-center gap-2.5 py-1.5 text-[13px] transition-colors",
                          collapsed ? "justify-center px-0" : "px-2",
                          active ? "font-medium" : "font-normal"
                        )}
                        style={{
                          color: active
                            ? "var(--color-text)"
                            : "var(--color-text-muted)",
                        }}
                      >
                        {active && !collapsed && (
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 -left-4 h-4 w-[1.5px] -translate-y-1/2"
                            style={{ backgroundColor: "var(--color-liturgical)" }}
                          />
                        )}
                        <NavIcon
                          name={item.icon}
                          className={cn(
                            "h-[15px] w-[15px] shrink-0 transition-opacity",
                            active
                              ? "opacity-100"
                              : "opacity-55 group-hover:opacity-95"
                          )}
                        />
                        {!collapsed && (
                          <span className="truncate transition-colors group-hover:text-[var(--color-text)]">
                            {item.label}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {authUser?.role === "admin" && (
            <div
              className="border-t pt-4"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-2.5 py-1.5 text-[13px] transition-colors hover:text-[var(--color-text)]",
                  collapsed ? "justify-center px-0" : "px-2"
                )}
                style={{ color: "var(--color-text-muted)" }}
              >
                <Shield className="h-[15px] w-[15px] shrink-0 opacity-65" strokeWidth={1.5} />
                {!collapsed && <span>Administração</span>}
              </Link>
            </div>
          )}
        </nav>

        {/* Rodapé minimalista da sidebar */}
        <div
          className={cn("border-t py-3.5", collapsed ? "px-2" : "px-4")}
          style={{ borderColor: "var(--color-hairline)" }}
        >
          <Link
            href="/configuracoes"
            className={cn(
              "flex items-center gap-2.5 py-1 transition-opacity hover:opacity-80",
              collapsed && "justify-center"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preferences.customAvatarDataUrl || currentAvatar.image_path}
              alt={preferences.displayName}
              className="h-6 w-6 shrink-0 rounded-full object-cover opacity-90"
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {preferences.displayName}
                </p>
                <p
                  className="truncate text-[10px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {authUser ? authUser.email : "Acervo pessoal"}
                </p>
              </div>
            )}
          </Link>
        </div>
      </aside>
      )}

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação móvel"
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div
            className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r"
            style={{
              backgroundColor: "var(--color-background)",
              borderColor: "var(--color-hairline)",
            }}
          >
            <div
              className="flex h-16 items-center justify-between border-b px-5"
              style={{ borderColor: "var(--color-hairline)" }}
            >
              <span className="font-editorial text-lg font-medium tracking-[0.26em]">
                VERITAS
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 opacity-70 hover:opacity-100"
                aria-label="Fechar menu"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>
            <nav className="flex-1 space-y-6 overflow-y-auto px-5 py-6">
              {NAVIGATION_GROUPS.map((group) => (
                <div key={group.title}>
                  <p
                    className="mb-2 text-[10px] font-medium tracking-[0.2em] uppercase opacity-70"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {group.title}
                  </p>
                  <ul className="space-y-1">
                    {group.items.map((item) => {
                      const active = isActive(item.href);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-3 py-2 text-sm transition-colors"
                            style={{
                              color: active
                                ? "var(--color-liturgical)"
                                : "var(--color-text)",
                              fontWeight: active ? 500 : 400,
                            }}
                          >
                            <NavIcon
                              name={item.icon}
                              className="h-4 w-4 shrink-0 opacity-70"
                            />
                            <span>{item.label}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}

      {/* Área Principal Editorial */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabeçalho silencioso de galeria (reduzido no modo de concentração) */}
        <header
          className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b px-5 backdrop-blur-md sm:px-8 lg:px-12"
          style={{
            backgroundColor:
              resolvedTheme === "dark"
                ? "rgba(20, 16, 14, 0.86)"
                : "rgba(247, 243, 236, 0.88)",
            borderColor: "var(--color-hairline)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            {!focusMode && (
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="-ml-1 p-1.5 opacity-80 lg:hidden"
                aria-label="Abrir menu de navegação"
              >
                <Menu className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )}

            {focusMode ? (
              <div className="flex items-center gap-3 text-xs">
                <span className="font-editorial text-sm tracking-[0.24em]">
                  VERITAS
                </span>
                <span className="opacity-30">·</span>
                <span
                  className="text-[11px] tracking-[0.14em] uppercase"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Modo de Concentração
                </span>
              </div>
            ) : (
              /* Placa litúrgica discreta — sem pill pesada */
              <div className="flex min-w-0 items-center gap-2.5 text-[11px] tracking-[0.06em]">
                <span
                  className="h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: "var(--color-liturgical)" }}
                />
                <span
                  className="truncate font-medium tracking-[0.12em] uppercase"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {liturgy.seasonName}
                </span>
                <span
                  className="hidden opacity-35 sm:inline"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  /
                </span>
                <span
                  className="hidden truncate capitalize sm:inline"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {liturgy.formattedDate}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            {!focusMode && (
              <>
                {/* Botão de busca claramente identificável */}
                <button
                  type="button"
                  onClick={() => setSearchOpen(true)}
                  className="veritas-btn-secondary flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs"
                  aria-label="Abrir busca global"
                >
                  <Search className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span className="hidden md:inline">Pesquisar</span>
                  <kbd
                    className="hidden rounded border px-1.5 py-0.5 text-[10px] tracking-wider opacity-75 md:inline"
                    style={{
                      borderColor: "var(--color-hairline)",
                      color: "var(--color-text-muted)",
                    }}
                  >
                    Ctrl K
                  </kbd>
                </button>

                <span
                  className="h-3.5 w-px opacity-25"
                  style={{ backgroundColor: "var(--color-text-muted)" }}
                  aria-hidden="true"
                />
              </>
            )}

            {/* Alternância Claro/Escuro com alvo de toque confortável */}
            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  themeMode: resolvedTheme === "dark" ? "light" : "dark",
                })
              }
              className="veritas-btn-ghost flex h-10 w-10 items-center justify-center p-0"
              aria-label={
                resolvedTheme === "dark"
                  ? "Mudar para tema claro (Museu de Arte Sacra)"
                  : "Mudar para tema escuro (Biblioteca Sacra Dark)"
              }
              title={
                resolvedTheme === "dark"
                  ? "Museu de Arte Sacra (Claro)"
                  : "Biblioteca Sacra Dark (Escuro)"
              }
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Moon className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>

            {focusMode ? (
              <Link
                href="/inicio"
                onClick={() => setFocusMode(false)}
                className="veritas-btn-secondary inline-flex min-h-[38px] items-center px-3.5 py-1.5 text-xs font-medium"
              >
                Sair do exame
              </Link>
            ) : (
              /* Perfil discreto */
              <Link
                href={authUser ? "/configuracoes" : "/auth/login"}
                className="flex items-center gap-2 text-xs transition-opacity hover:opacity-80"
                aria-label="Perfil e conta"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preferences.customAvatarDataUrl || currentAvatar.image_path}
                  alt={preferences.displayName}
                  className="h-6 w-6 rounded-full object-cover"
                />
                <span
                  className="hidden sm:inline"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {authUser ? preferences.displayName : "Entrar"}
                </span>
              </Link>
            )}
          </div>
        </header>

        {/* Conteúdo com amplo respiro editorial */}
        <main
          className={cn(
            "mx-auto w-full flex-1 px-5 py-9 sm:px-8 lg:px-12 lg:py-14",
            focusMode ? "max-w-[780px]" : "max-w-[1120px]"
          )}
        >
          {children}
        </main>

        {/* Colofão editorial sóbrio (oculto no modo de concentração) */}
        {!focusMode && (
        <footer
          className="border-t px-5 py-8 text-[11px] sm:px-8 lg:px-12"
          style={{
            borderColor: "var(--color-hairline)",
            color: "var(--color-text-muted)",
          }}
        >
          <div className="mx-auto flex max-w-[1120px] flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <p className="leading-relaxed">
              <span className="font-editorial text-xs tracking-[0.22em]">
                VERITAS
              </span>
              <span className="mx-2 opacity-40">·</span>
              Formação católica fundamentada no Magistério, na Escritura e na
              Tradição.
            </p>
            <div className="flex flex-wrap gap-5">
              <Link
                href="/configuracoes#creditos"
                className="transition-colors hover:text-[var(--color-text)]"
              >
                Créditos
              </Link>
              <Link
                href="/referencias"
                className="transition-colors hover:text-[var(--color-text)]"
              >
                Referências
              </Link>
              <Link
                href="/exame-de-consciencia"
                className="transition-colors hover:text-[var(--color-text)]"
              >
                Privacidade (Confessio)
              </Link>
              <Link
                href="/admin"
                className="transition-colors hover:text-[var(--color-text)]"
              >
                Qualidade dos Dados
              </Link>
            </div>
          </div>
        </footer>
        )}
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
