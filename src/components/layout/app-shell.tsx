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
import { CATHOLIC_AVATARS, NAVIGATION_GROUPS, type NavItemConfig } from "@/config/site";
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
  switch (name) {
    case "home":
      return <Home className={className} />;
    case "heart-handshake":
      return <HeartHandshake className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    case "network":
      return <Network className={className} />;
    case "book-open":
      return <BookOpen className={className} />;
    case "shield":
      return <Shield className={className} />;
    case "library":
      return <Library className={className} />;
    case "crown":
      return <Crown className={className} />;
    case "bookmark":
      return <Bookmark className={className} />;
    case "settings":
      return <Settings className={className} />;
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
  const {
    preferences,
    resolvedTheme,
    updatePreferences,
    authUser,
  } = useVeritas();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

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
      {/* Sidebar Desktop recolhível */}
      <aside
        aria-label="Navegação principal"
        className={cn(
          "hidden shrink-0 flex-col border-r transition-[width] duration-200 lg:flex",
          collapsed ? "w-[74px]" : "w-[264px]"
        )}
        style={{
          backgroundColor: "var(--color-surface)",
          borderColor: "var(--color-border)",
        }}
      >
        {/* Identidade Veritas */}
        <div
          className="flex h-16 items-center justify-between border-b px-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <Link
            href="/inicio"
            className="flex items-center gap-2.5 overflow-hidden"
            aria-label="Veritas — Página inicial"
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border font-ceremonial text-sm font-semibold"
              style={{
                borderColor: "var(--color-liturgical)",
                color: "var(--color-liturgical)",
                backgroundColor: "var(--color-liturgical-soft)",
              }}
            >
              V
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <span className="font-ceremonial block text-base font-semibold tracking-[0.18em]">
                  VERITAS
                </span>
                <span
                  className="block truncate text-[10px] tracking-wider uppercase"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {liturgy.seasonName}
                </span>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-md p-1.5 hover:bg-[var(--color-liturgical-soft)]"
            aria-label={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"}
            title={collapsed ? "Expandir menu" : "Recolher menu"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Grupos de navegação */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAVIGATION_GROUPS.map((group) => (
            <div key={group.title}>
              {!collapsed && (
                <p
                  className="mb-1.5 px-2.5 text-[11px] font-medium tracking-[0.12em] uppercase"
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
                          "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm transition-colors",
                          collapsed && "justify-center px-0",
                          active
                            ? "font-medium"
                            : "hover:bg-[var(--color-liturgical-soft)]"
                        )}
                        style={
                          active
                            ? {
                                backgroundColor: "var(--color-liturgical-soft)",
                                color: "var(--color-liturgical)",
                                borderLeft: collapsed
                                  ? undefined
                                  : "2px solid var(--color-liturgical)",
                              }
                            : { color: "var(--color-text)" }
                        }
                      >
                        <NavIcon name={item.icon} className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          {/* Link discreto para Admin apenas se usuário for admin */}
          {authUser?.role === "admin" && (
            <div className="border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
              <Link
                href="/admin"
                className="flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm hover:bg-[var(--color-liturgical-soft)]"
              >
                <Shield className="h-4 w-4 shrink-0" />
                {!collapsed && <span>Administração</span>}
              </Link>
            </div>
          )}
        </nav>

        {/* Rodapé discreto da sidebar com perfil */}
        <div
          className="border-t p-3"
          style={{ borderColor: "var(--color-border)" }}
        >
          <Link
            href="/configuracoes"
            className={cn(
              "flex items-center gap-2.5 rounded-lg p-1.5 transition-colors hover:bg-[var(--color-liturgical-soft)]",
              collapsed && "justify-center"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preferences.customAvatarDataUrl || currentAvatar.image_path}
              alt={preferences.displayName}
              className="h-8 w-8 shrink-0 rounded-full object-cover"
            />
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium">
                  {preferences.displayName}
                </p>
                <p
                  className="truncate text-[11px]"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {authUser ? authUser.email : "Modo pessoal local"}
                </p>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Drawer Mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu de navegação móvel"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div
            className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r"
            style={{
              backgroundColor: "var(--color-surface)",
              borderColor: "var(--color-border)",
            }}
          >
            <div
              className="flex h-16 items-center justify-between border-b px-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <span className="font-ceremonial text-base font-semibold tracking-[0.18em]">
                VERITAS
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-md p-2"
                aria-label="Fechar menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
              {NAVIGATION_GROUPS.map((group) => (
                <div key={group.title}>
                  <p
                    className="mb-1.5 px-2.5 text-[11px] font-medium tracking-[0.12em] uppercase"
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
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm"
                            style={
                              active
                                ? {
                                    backgroundColor: "var(--color-liturgical-soft)",
                                    color: "var(--color-liturgical)",
                                    fontWeight: 500,
                                  }
                                : undefined
                            }
                          >
                            <NavIcon name={item.icon} className="h-4 w-4 shrink-0" />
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

      {/* Área Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Cabeçalho elegante */}
        <header
          className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-4 backdrop-blur-md sm:px-6"
          style={{
            backgroundColor:
              resolvedTheme === "dark"
                ? "rgba(28, 25, 32, 0.88)"
                : "rgba(242, 235, 221, 0.88)",
            borderColor: "var(--color-border)",
          }}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-md p-2 lg:hidden"
              aria-label="Abrir menu de navegação"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="veritas-liturgical-badge inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-medium">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: "var(--color-liturgical)" }}
                  />
                  {liturgy.seasonName}
                </span>
                <span
                  className="hidden capitalize sm:inline"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {liturgy.formattedDate}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Busca Global */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="veritas-btn-secondary flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs sm:text-sm"
              aria-label="Abrir busca global"
            >
              <Search className="h-4 w-4" />
              <span className="hidden md:inline" style={{ color: "var(--color-text-muted)" }}>
                Buscar no Veritas...
              </span>
              <kbd
                className="hidden rounded border px-1.5 py-0.5 text-[10px] md:inline"
                style={{
                  borderColor: "var(--color-border)",
                  color: "var(--color-text-muted)",
                }}
              >
                Ctrl K
              </kbd>
            </button>

            {/* Alternância rápida Claro/Escuro */}
            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  themeMode: resolvedTheme === "dark" ? "light" : "dark",
                })
              }
              className="veritas-btn-secondary rounded-lg p-2"
              aria-label={
                resolvedTheme === "dark"
                  ? "Mudar para tema claro (Museu de Arte Sacra)"
                  : "Mudar para tema escuro (Biblioteca Sacra Dark)"
              }
              title={
                resolvedTheme === "dark" ? "Tema claro" : "Biblioteca Sacra Dark"
              }
            >
              {resolvedTheme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            {/* Acesso à conta / perfil */}
            <Link
              href={authUser ? "/configuracoes" : "/auth/login"}
              className="flex items-center gap-2 rounded-full border p-0.5 pr-2.5 text-xs transition-colors hover:border-[var(--color-liturgical)]"
              style={{ borderColor: "var(--color-border)" }}
              aria-label="Perfil e conta"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preferences.customAvatarDataUrl || currentAvatar.image_path}
                alt={preferences.displayName}
                className="h-7 w-7 rounded-full object-cover"
              />
              <span className="hidden font-medium sm:inline">
                {authUser ? preferences.displayName : "Entrar"}
              </span>
            </Link>
          </div>
        </header>

        {/* Conteúdo da página */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>

        {/* Rodapé sóbrio e transparente */}
        <footer
          className="border-t px-4 py-5 text-xs sm:px-6"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-text-muted)",
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              <span className="font-ceremonial tracking-widest">VERITAS</span> ·
              Formação católica fundamentada no Magistério, na Escritura e na Tradição.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/configuracoes#sobre" className="hover:underline">
                Fontes e Créditos
              </Link>
              <Link href="/exame-de-consciencia" className="hover:underline">
                Privacidade (Confessio)
              </Link>
              <Link href="/admin" className="hover:underline">
                Qualidade dos Dados
              </Link>
            </div>
          </div>
        </footer>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
