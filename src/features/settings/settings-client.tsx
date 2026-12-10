"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookMarked,
  Check,
  Download,
  ExternalLink,
  Info,
  Lock,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  Upload,
  User,
} from "lucide-react";
import type { ExternalSourceItem, LiturgicalColorKey } from "@/types/veritas";
import { ARTWORK_CREDITS, CATHOLIC_AVATARS } from "@/config/site";
import { useVeritas } from "@/components/providers/veritas-provider";
import { avatarFileSchema, preferencesSchema } from "@/schemas/veritas";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const LITURGICAL_COLOR_OPTIONS: Array<{
  key: LiturgicalColorKey | null;
  label: string;
  meaning: string;
  swatch: string;
}> = [
  {
    key: null,
    label: "Automática do dia",
    meaning: "Segue o calendário litúrgico real",
    swatch: "linear-gradient(135deg, #532c6b, #8a6427, #24573a, #7c222b)",
  },
  {
    key: "roxo",
    label: "Roxo",
    meaning: "Advento e Quaresma",
    swatch: "#532c6b",
  },
  {
    key: "branco",
    label: "Branco",
    meaning: "Natal, Páscoa e Solenidades",
    swatch: "#ac8549",
  },
  {
    key: "verde",
    label: "Verde",
    meaning: "Tempo Comum",
    swatch: "#24573a",
  },
  {
    key: "vermelho",
    label: "Vermelho",
    meaning: "Pentecostes, Paixão e Mártires",
    swatch: "#7c222b",
  },
  {
    key: "rosa",
    label: "Rosa",
    meaning: "Domingos Gaudete e Laetare",
    swatch: "#873e5c",
  },
];

const LITURGICAL_LABELS: Record<LiturgicalColorKey, string> = {
  roxo: "Roxo",
  branco: "Branco",
  verde: "Verde",
  vermelho: "Vermelho",
  rosa: "Rosa",
};

const FONT_SCALE_OPTIONS: Array<{
  value: "small" | "normal" | "large" | "xlarge";
  label: string;
  sample: string;
}> = [
  { value: "small", label: "Compacta", sample: "Aa" },
  { value: "normal", label: "Padrão", sample: "Aa" },
  { value: "large", label: "Ampliada", sample: "Aa" },
  { value: "xlarge", label: "Extra grande", sample: "Aa" },
];

export function SettingsClient({
  externalSources,
}: {
  externalSources: ExternalSourceItem[];
}) {
  const router = useRouter();
  const {
    hydrated,
    supabaseConfigured,
    authUser,
    liveLiturgicalColor,
    resolvedTheme,
    preferences,
    updatePreferences,
    clearReadingHistory,
    exportPersonalDataJson,
    readingProgress,
    formationHistory,
  } = useVeritas();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [displayNameInput, setDisplayNameInput] = useState(
    preferences.displayName
  );
  const [nameFeedback, setNameFeedback] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [avatarCategory, setAvatarCategory] = useState<string>("Todas");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [privacyNotice, setPrivacyNotice] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated) {
      setDisplayNameInput(preferences.displayName);
    }
  }, [hydrated, preferences.displayName]);

  const avatarCategories = useMemo(() => {
    const unique = Array.from(
      new Set(CATHOLIC_AVATARS.map((avatar) => avatar.category))
    );
    return ["Todas", ...unique];
  }, []);

  const filteredAvatars = useMemo(() => {
    if (avatarCategory === "Todas") return CATHOLIC_AVATARS;
    return CATHOLIC_AVATARS.filter((a) => a.category === avatarCategory);
  }, [avatarCategory]);

  const selectedAvatar =
    CATHOLIC_AVATARS.find((a) => a.avatar_code === preferences.avatarCode) ??
    CATHOLIC_AVATARS[0];

  const activeAvatarSrc =
    preferences.customAvatarDataUrl || selectedAvatar.image_path;

  const handleSaveDisplayName = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = preferencesSchema.shape.displayName.safeParse(
      displayNameInput
    );
    if (!parsed.success) {
      setNameFeedback({
        kind: "error",
        text: "Informe um nome de exibição entre 2 e 60 caracteres.",
      });
      return;
    }

    const cleanName = parsed.data;
    updatePreferences({ displayName: cleanName });

    if (supabaseConfigured && authUser) {
      try {
        const supabase = createClient();
        if (supabase) {
          await supabase
            .schema("veritas_user")
            .from("profiles")
            .update({ display_name: cleanName })
            .eq("user_id", authUser.id);
        }
      } catch {
        // Mantém salvo localmente sem interromper a experiência
      }
    }

    setNameFeedback({
      kind: "ok",
      text: "Nome de exibição atualizado com sucesso.",
    });
  };

  const handleSelectGalleryAvatar = (avatarCode: string) => {
    updatePreferences({ avatarCode, customAvatarDataUrl: null });
    setUploadError(null);
    setUploadNotice("Emblema católico selecionado para o seu perfil.");
  };

  const handleAvatarUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploadNotice(null);

    const validation = avatarFileSchema.safeParse({
      size: file.size,
      type: file.type,
    });

    if (!validation.success) {
      setUploadError(
        validation.error.issues[0]?.message ??
          "Arquivo inválido. Envie PNG, JPEG ou WebP de até 2 MB."
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    try {
      // Se conectado ao Supabase Auth, tenta enviar para o bucket "avatars"
      if (supabaseConfigured && authUser) {
        const supabase = createClient();
        if (supabase) {
          const ext =
            file.type === "image/png"
              ? "png"
              : file.type === "image/webp"
                ? "webp"
                : "jpg";
          const storagePath = `${authUser.id}/avatar.${ext}`;
          const { error: storageError } = await supabase.storage
            .from("avatars")
            .upload(storagePath, file, {
              upsert: true,
              contentType: file.type,
            });
          if (!storageError) {
            const { data } = supabase.storage
              .from("avatars")
              .getPublicUrl(storagePath);
            if (data?.publicUrl) {
              updatePreferences({
                customAvatarDataUrl: `${data.publicUrl}?t=${Date.now()}`,
              });
              setUploadNotice(
                "Imagem personalizada enviada e salva na sua conta."
              );
              return;
            }
          }
        }
      }

      // Fallback seguro via FileReader (pré-visualização e armazenamento local)
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") {
            resolve(reader.result);
          } else {
            reject(new Error("Falha ao ler a imagem selecionada."));
          }
        };
        reader.onerror = () =>
          reject(new Error("Não foi possível ler o arquivo de imagem."));
        reader.readAsDataURL(file);
      });

      updatePreferences({ customAvatarDataUrl: dataUrl });
      setUploadNotice(
        "Imagem personalizada validada e aplicada ao seu perfil local."
      );
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Não foi possível processar a imagem."
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createClient();
      if (supabase) {
        await supabase.auth.signOut();
      }
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const handleExportJson = () => {
    const json = exportPersonalDataJson();
    const blob = new Blob([json], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "veritas-dados-pessoais.json";
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setPrivacyNotice(
      "Arquivo veritas-dados-pessoais.json exportado com sucesso."
    );
  };

  const handleClearHistory = () => {
    clearReadingHistory();
    setConfirmClearHistory(false);
    setPrivacyNotice(
      "Histórico de leitura e de formação diária removido do navegador."
    );
  };

  const readingCount = Object.keys(readingProgress).length;

  return (
    <div className="space-y-8">
      {/* Cabeçalho */}
      <header className="space-y-3">
        <div>
          <p
            className="font-ceremonial text-xs tracking-[0.2em] uppercase"
            style={{ color: "var(--color-liturgical)" }}
          >
            Preferências &amp; Transparência
          </p>
          <h1 className="font-editorial mt-1 text-3xl font-semibold sm:text-4xl">
            Configurações
          </h1>
          <p
            className="mt-1.5 max-w-2xl text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            Personalize seu perfil com avatares católicos, ajuste o tema e as
            cores litúrgicas, controle sua privacidade (LGPD) e consulte as
            fontes verificadas do projeto.
          </p>
        </div>

        {/* Navegação rápida entre as 4 seções */}
        <nav
          aria-label="Seções de Configurações"
          className="flex flex-wrap gap-2 pt-1"
        >
          {[
            { href: "#conta", label: "1. Conta e Perfil" },
            { href: "#aparencia", label: "2. Aparência e Liturgia" },
            { href: "#privacidade", label: "3. Privacidade (LGPD)" },
            { href: "#sobre", label: "4. Informações e Fontes" },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="veritas-btn-secondary rounded-full px-3.5 py-1.5 text-xs font-medium"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      {/* ====================================================================
          SEÇÃO 1: CONTA E PERFIL + GALERIA DE 14 AVATARES CATÓLICOS
         ==================================================================== */}
      <section
        id="conta"
        aria-labelledby="heading-conta"
        className="veritas-surface scroll-mt-20 space-y-6 rounded-2xl p-5 sm:p-6"
      >
        <div
          className="flex items-center gap-3 border-b pb-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--color-liturgical-soft)",
              color: "var(--color-liturgical)",
            }}
          >
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="heading-conta"
              className="font-editorial text-2xl font-semibold"
            >
              Conta e Perfil
            </h2>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Identidade pessoal, conexão de conta e galeria iconográfica de
              avatares.
            </p>
          </div>
        </div>

        {/* Cartão de pré-visualização imediata + Status Auth */}
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="veritas-elevated flex flex-col justify-between gap-4 rounded-xl p-4 lg:col-span-5">
            <div className="flex items-center gap-4">
              <div
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2"
                style={{
                  borderColor: "var(--color-liturgical)",
                  backgroundColor: "var(--color-surface)",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeAvatarSrc}
                  alt={
                    preferences.customAvatarDataUrl
                      ? "Avatar personalizado do perfil"
                      : selectedAvatar.label
                  }
                  className="sacred-artwork-img h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-editorial truncate text-2xl font-semibold">
                  {hydrated ? preferences.displayName : "Peregrino"}
                </p>
                <p
                  className="truncate text-xs"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {preferences.customAvatarDataUrl
                    ? "Imagem personalizada"
                    : `${selectedAvatar.label} (${selectedAvatar.category})`}
                </p>
                <div className="mt-2">
                  {authUser ? (
                    <span className="veritas-liturgical-badge inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium">
                      <Check className="h-3 w-3" />
                      Conta conectada ({authUser.role})
                    </span>
                  ) : supabaseConfigured ? (
                    <span
                      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px]"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Visitante · Não autenticado
                    </span>
                  ) : (
                    <span
                      className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px]"
                      style={{
                        borderColor: "var(--color-border)",
                        color: "var(--color-text-muted)",
                      }}
                    >
                      Modo Pessoal Local (Supabase opcional)
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div
              className="border-t pt-3 text-xs"
              style={{ borderColor: "var(--color-border)" }}
            >
              {authUser ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="truncate"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {authUser.email}
                  </span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>{signingOut ? "Saindo…" : "Sair da conta"}</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span style={{ color: "var(--color-text-muted)" }}>
                    {supabaseConfigured
                      ? "Entre para sincronizar favoritos e progresso."
                      : "Dados salvos localmente neste navegador."}
                  </span>
                  <Link
                    href="/auth/login"
                    className="veritas-btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Entrar</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Formulário Nome de Exibição + Upload Personalizado */}
          <div className="space-y-4 lg:col-span-7">
            <form onSubmit={handleSaveDisplayName} className="space-y-2">
              <label
                htmlFor="display-name-input"
                className="block text-xs font-medium tracking-wide uppercase"
                style={{ color: "var(--color-text-muted)" }}
              >
                Nome de exibição
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="display-name-input"
                  type="text"
                  value={displayNameInput}
                  onChange={(e) => {
                    setDisplayNameInput(e.target.value);
                    if (nameFeedback) setNameFeedback(null);
                  }}
                  maxLength={60}
                  placeholder="Como deseja ser chamado(a)"
                  className="veritas-surface flex-1 rounded-lg px-3.5 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="veritas-btn-primary rounded-lg px-4 py-2 text-xs font-medium"
                >
                  Salvar nome
                </button>
              </div>
              {nameFeedback && (
                <p
                  role="status"
                  className="text-xs"
                  style={{
                    color:
                      nameFeedback.kind === "ok"
                        ? "var(--color-liturgical)"
                        : "#9f2d2d",
                  }}
                >
                  {nameFeedback.text}
                </p>
              )}
            </form>

            {/* Upload de avatar personalizado */}
            <div
              className="rounded-xl border border-dashed p-4"
              style={{ borderColor: "var(--color-border)" }}
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">
                    Enviar imagem personalizada
                  </p>
                  <p
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Formatos aceitos: PNG, JPEG ou WebP (máximo de 2 MB).
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAvatarUpload}
                    className="sr-only"
                    id="custom-avatar-upload"
                  />
                  <label
                    htmlFor="custom-avatar-upload"
                    className={cn(
                      "veritas-btn-secondary inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium",
                      uploading && "pointer-events-none opacity-60"
                    )}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>{uploading ? "Validando…" : "Escolher arquivo"}</span>
                  </label>
                  {preferences.customAvatarDataUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        updatePreferences({ customAvatarDataUrl: null });
                        setUploadError(null);
                        setUploadNotice(
                          "Avatar restaurado para os emblemas da galeria católica."
                        );
                      }}
                      className="veritas-btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Voltar aos emblemas</span>
                    </button>
                  )}
                </div>
              </div>
              {uploadError && (
                <p
                  role="alert"
                  className="mt-2 text-xs font-medium"
                  style={{ color: "#a12626" }}
                >
                  {uploadError}
                </p>
              )}
              {uploadNotice && !uploadError && (
                <p
                  role="status"
                  className="mt-2 text-xs"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {uploadNotice}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Galeria de 14 Avatares Católicos */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-editorial text-xl font-semibold">
                Galeria de Avatares Católicos ({CATHOLIC_AVATARS.length}{" "}
                emblemas)
              </h3>
              <p
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Escolha um emblema sacro curado para o seu perfil no Veritas.
              </p>
            </div>
          </div>

          {/* Filtro por categoria */}
          <div className="flex flex-wrap gap-1.5">
            {avatarCategories.map((cat) => {
              const active = avatarCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAvatarCategory(cat)}
                  aria-pressed={active}
                  className="rounded-full px-3 py-1 text-xs font-medium transition-colors"
                  style={
                    active
                      ? {
                          backgroundColor: "var(--color-liturgical)",
                          color: "var(--color-liturgical-on)",
                        }
                      : {
                          backgroundColor: "var(--color-background)",
                          color: "var(--color-text-muted)",
                          border: "1px solid var(--color-border)",
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Grade de avatares */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
            {filteredAvatars.map((avatar) => {
              const isSelected =
                !preferences.customAvatarDataUrl &&
                preferences.avatarCode === avatar.avatar_code;
              return (
                <button
                  key={avatar.avatar_code}
                  type="button"
                  onClick={() => handleSelectGalleryAvatar(avatar.avatar_code)}
                  aria-pressed={isSelected}
                  className="group flex flex-col items-center rounded-xl border p-3 text-center transition-all hover:border-[var(--color-liturgical)]"
                  style={{
                    borderColor: isSelected
                      ? "var(--color-liturgical)"
                      : "var(--color-border)",
                    backgroundColor: isSelected
                      ? "var(--color-liturgical-soft)"
                      : "var(--color-background)",
                  }}
                >
                  <div className="relative">
                    <div
                      className="h-16 w-16 overflow-hidden rounded-full border-2 transition-transform group-hover:scale-105"
                      style={{
                        borderColor: isSelected
                          ? "var(--color-liturgical)"
                          : "var(--color-border)",
                        backgroundColor: "var(--color-surface)",
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={avatar.image_path}
                        alt={avatar.label}
                        className="sacred-artwork-img h-full w-full object-cover"
                      />
                    </div>
                    {isSelected && (
                      <span
                        className="absolute -right-0.5 -bottom-0.5 flex h-5 w-5 items-center justify-center rounded-full"
                        style={{
                          backgroundColor: "var(--color-liturgical)",
                          color: "var(--color-liturgical-on)",
                        }}
                        aria-hidden="true"
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <span className="mt-2 line-clamp-2 text-xs font-medium leading-tight">
                    {avatar.label}
                  </span>
                  <span
                    className="mt-0.5 text-[10px]"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {avatar.category}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 2: APARÊNCIA E LITURGIA
         ==================================================================== */}
      <section
        id="aparencia"
        aria-labelledby="heading-aparencia"
        className="veritas-surface scroll-mt-20 space-y-6 rounded-2xl p-5 sm:p-6"
      >
        <div
          className="flex items-center gap-3 border-b pb-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--color-liturgical-soft)",
              color: "var(--color-liturgical)",
            }}
          >
            <Palette className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="heading-aparencia"
              className="font-editorial text-2xl font-semibold"
            >
              Aparência e Liturgia
            </h2>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Tema visual, adaptação ao calendário litúrgico e conforto de
              leitura.
            </p>
          </div>
        </div>

        {/* Seletor de Tema */}
        <div className="space-y-2.5">
          <p className="text-xs font-medium tracking-wide uppercase" style={{ color: "var(--color-text-muted)" }}>
            Tema visual (ativo agora:{" "}
            {resolvedTheme === "dark" ? "Escuro" : "Claro"})
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                value: "light" as const,
                title: "Tema Claro",
                subtitle: "Museu de Arte Sacra",
                icon: <Sun className="h-4 w-4" />,
              },
              {
                value: "dark" as const,
                title: "Tema Escuro",
                subtitle: "Biblioteca Sacra Dark",
                icon: <Moon className="h-4 w-4" />,
              },
              {
                value: "auto" as const,
                title: "Automático",
                subtitle: "Segue a preferência do sistema",
                icon: <Monitor className="h-4 w-4" />,
              },
            ].map((option) => {
              const active = preferences.themeMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => updatePreferences({ themeMode: option.value })}
                  aria-pressed={active}
                  className="flex items-start gap-3 rounded-xl border p-4 text-left transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--color-liturgical)"
                      : "var(--color-border)",
                    backgroundColor: active
                      ? "var(--color-liturgical-soft)"
                      : "var(--color-background)",
                  }}
                >
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: active
                        ? "var(--color-liturgical)"
                        : "var(--color-surface)",
                      color: active
                        ? "var(--color-liturgical-on)"
                        : "var(--color-text)",
                    }}
                  >
                    {option.icon}
                  </span>
                  <span>
                    <span className="block text-sm font-medium">
                      {option.title}
                    </span>
                    <span
                      className="block text-xs"
                      style={{ color: "var(--color-text-muted)" }}
                    >
                      {option.subtitle}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Toggle Adaptação Litúrgica */}
        <div
          className="flex items-center justify-between gap-4 rounded-xl border p-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div>
            <p className="text-sm font-medium">
              Adaptação automática ao Tempo Litúrgico
            </p>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Ajusta acentos, selos e detalhes sutis conforme a cor litúrgica
              (hoje:{" "}
              <strong>{LITURGICAL_LABELS[liveLiturgicalColor]}</strong>),
              mantendo contraste acessível WCAG AA.
            </p>
          </div>
          <SwitchButton
            checked={preferences.liturgicalAdaptation}
            onChange={(val) =>
              updatePreferences({ liturgicalAdaptation: val })
            }
            label="Ativar adaptação automática ao Tempo Litúrgico"
          />
        </div>

        {/* Seletor de pré-visualização de cor litúrgica */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p
              className="text-xs font-medium tracking-wide uppercase"
              style={{ color: "var(--color-text-muted)" }}
            >
              Pré-visualizar cor litúrgica
            </p>
            {!preferences.liturgicalAdaptation && (
              <span
                className="text-xs"
                style={{ color: "var(--color-text-muted)" }}
              >
                Ative a adaptação litúrgica acima para visualizar as cores.
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {LITURGICAL_COLOR_OPTIONS.map((opt) => {
              const active = preferences.liturgicalColorOverride === opt.key;
              return (
                <button
                  key={opt.key ?? "auto"}
                  type="button"
                  onClick={() =>
                    updatePreferences({
                      liturgicalColorOverride: opt.key,
                      liturgicalAdaptation: true,
                    })
                  }
                  aria-pressed={active}
                  className="flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--color-liturgical)"
                      : "var(--color-border)",
                    backgroundColor: active
                      ? "var(--color-liturgical-soft)"
                      : "var(--color-background)",
                  }}
                >
                  <span
                    className="h-5 w-5 rounded-full border"
                    style={{
                      background: opt.swatch,
                      borderColor: "var(--color-border)",
                    }}
                    aria-hidden="true"
                  />
                  <span className="text-xs font-medium">{opt.label}</span>
                  <span
                    className="text-[11px] leading-tight"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    {opt.key === null
                      ? `Hoje: ${LITURGICAL_LABELS[liveLiturgicalColor]}`
                      : opt.meaning}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tamanho da fonte de leitura + Pré-visualização */}
        <div className="space-y-3">
          <p
            className="text-xs font-medium tracking-wide uppercase"
            style={{ color: "var(--color-text-muted)" }}
          >
            Tamanho da fonte de leitura
          </p>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {FONT_SCALE_OPTIONS.map((opt) => {
              const active = preferences.fontScale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => updatePreferences({ fontScale: opt.value })}
                  aria-pressed={active}
                  className="flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors"
                  style={{
                    borderColor: active
                      ? "var(--color-liturgical)"
                      : "var(--color-border)",
                    backgroundColor: active
                      ? "var(--color-liturgical-soft)"
                      : "var(--color-background)",
                  }}
                >
                  <span className="text-xs font-medium">{opt.label}</span>
                  <span className="font-editorial text-lg font-semibold">
                    {opt.sample}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="rounded-xl border p-4"
            style={{
              borderColor: "var(--color-border)",
              backgroundColor: "var(--color-background)",
            }}
          >
            <p
              className="text-[11px] tracking-wider uppercase"
              style={{ color: "var(--color-text-muted)" }}
            >
              Pré-visualização de leitura
            </p>
            <p className="font-reading mt-1.5">
              &ldquo;A fé e a razão constituem como que as duas asas pelas quais
              o espírito humano se eleva para a contemplação da verdade.&rdquo;
            </p>
          </div>
        </div>

        {/* Redução de animações */}
        <div
          className="flex items-center justify-between gap-4 rounded-xl border p-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div>
            <p className="text-sm font-medium">Redução de animações</p>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Desativa transições e movimentos decorativos para uma leitura mais
              serena e confortável.
            </p>
          </div>
          <SwitchButton
            checked={preferences.reducedMotion}
            onChange={(val) => updatePreferences({ reducedMotion: val })}
            label="Ativar redução de animações"
          />
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 3: PRIVACIDADE (LGPD)
         ==================================================================== */}
      <section
        id="privacidade"
        aria-labelledby="heading-privacidade"
        className="veritas-surface scroll-mt-20 space-y-5 rounded-2xl p-5 sm:p-6"
      >
        <div
          className="flex items-center gap-3 border-b pb-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--color-liturgical-soft)",
              color: "var(--color-liturgical)",
            }}
          >
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="heading-privacidade"
              className="font-editorial text-2xl font-semibold"
            >
              Privacidade (LGPD)
            </h2>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Controle transparente dos seus dados pessoais, portabilidade e
              sigilo espiritual.
            </p>
          </div>
        </div>

        {/* Toggle histórico */}
        <div
          className="flex items-center justify-between gap-4 rounded-xl border p-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div>
            <p className="text-sm font-medium">
              Salvar histórico de leitura e formação diária
            </p>
            <p
              className="mt-0.5 text-xs"
              style={{ color: "var(--color-text-muted)" }}
            >
              Registra páginas lidas na Biblioteca e datas da Formação Diária
              visitadas ({readingCount} obra(s) e {formationHistory.length}{" "}
              dia(s) registrados atualmente).
            </p>
          </div>
          <SwitchButton
            checked={preferences.storeReadingHistory}
            onChange={(val) => updatePreferences({ storeReadingHistory: val })}
            label="Salvar histórico de leitura e formação diária"
          />
        </div>

        {/* Ações LGPD: Exportar JSON e Limpar Histórico */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="veritas-btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium"
          >
            <Download className="h-4 w-4" />
            <span>Exportar meus dados (JSON)</span>
          </button>

          {!confirmClearHistory ? (
            <button
              type="button"
              onClick={() => {
                setConfirmClearHistory(true);
                setPrivacyNotice(null);
              }}
              className="veritas-btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium"
            >
              <Trash2 className="h-4 w-4" />
              <span>Limpar histórico</span>
            </button>
          ) : (
            <div
              className="veritas-elevated flex flex-wrap items-center gap-2 rounded-lg px-3 py-2 text-xs"
              role="alert"
            >
              <span>Confirmar exclusão do histórico de leitura e formação?</span>
              <button
                type="button"
                onClick={handleClearHistory}
                className="veritas-btn-primary rounded-md px-2.5 py-1 font-medium"
              >
                Sim, limpar
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearHistory(false)}
                className="veritas-btn-secondary rounded-md px-2.5 py-1"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {privacyNotice && (
          <p
            role="status"
            className="veritas-liturgical-badge rounded-lg px-3.5 py-2.5 text-xs"
          >
            {privacyNotice}
          </p>
        )}

        {/* Esclarecimento de minimização e sigilo */}
        <div
          className="rounded-xl border p-4 text-sm leading-relaxed"
          style={{
            borderColor: "var(--color-liturgical-border)",
            backgroundColor: "var(--color-background)",
          }}
        >
          <div className="flex items-start gap-3">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0"
              style={{ color: "var(--color-liturgical)" }}
            />
            <div className="space-y-1.5 text-xs sm:text-sm">
              <p className="font-medium">
                Minimização de dados e sigilo absoluto do Exame de Consciência
              </p>
              <p style={{ color: "var(--color-text-muted)" }}>
                O Veritas coleta apenas o estritamente necessário para a sua
                experiência de estudo (preferências de interface, favoritos e,
                se autorizado, progresso de leitura). Não utilizamos rastreio
                publicitário nem venda de dados. As reflexões e marcações do{" "}
                <strong>Exame de Consciência (Confessio)</strong> existem
                somente na memória temporária da sessão e{" "}
                <strong>nunca são gravadas, enviadas ou exportadas</strong>.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          SEÇÃO 4: INFORMAÇÕES (#sobre)
         ==================================================================== */}
      <section
        id="sobre"
        aria-labelledby="heading-sobre"
        className="veritas-surface scroll-mt-20 space-y-6 rounded-2xl p-5 sm:p-6"
      >
        <div
          className="flex items-center gap-3 border-b pb-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{
              backgroundColor: "var(--color-liturgical-soft)",
              color: "var(--color-liturgical)",
            }}
          >
            <Info className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="heading-sobre"
              className="font-editorial text-2xl font-semibold"
            >
              Informações, Fontes e Direitos
            </h2>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              Sobre o Veritas, fontes externas verificadas, créditos artísticos
              e termos de utilização.
            </p>
          </div>
        </div>

        {/* Sobre o Veritas */}
        <div className="space-y-2">
          <h3 className="font-editorial text-xl font-semibold">
            Sobre o Veritas
          </h3>
          <p
            className="text-sm leading-relaxed"
            style={{ color: "var(--color-text-muted)" }}
          >
            O <strong>Veritas</strong> é uma plataforma católica de formação
            diária, aprofundamento doutrinário, história da Igreja, catecismos,
            biblioteca histórica e vida de oração. Todo conteúdo editorial é
            organizado por camadas claras de autoridade (Magistério e Catecismos
            oficiais, Padres e Doutores da Igreja, obras teológicas e
            históricas), distinguindo rigorosamente textos originais, resumos
            verificados e meditações originais.
          </p>
        </div>

        {/* Fontes externas verificadas */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <BookMarked
              className="h-4 w-4"
              style={{ color: "var(--color-liturgical)" }}
            />
            <h3 className="font-editorial text-xl font-semibold">
              Fontes Externas Verificadas ({externalSources.length})
            </h3>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {externalSources.map((src) => (
              <article
                key={src.external_source_id}
                className="rounded-xl border p-4"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                  <span className="veritas-liturgical-badge rounded px-2 py-0.5 font-medium">
                    {src.authority_tier}
                  </span>
                  <span style={{ color: "var(--color-text-muted)" }}>
                    Consultado em {src.consultation_date}
                  </span>
                </div>
                <h4 className="font-editorial mt-2 text-lg font-semibold">
                  {src.name}
                </h4>
                <p
                  className="mt-1 text-xs leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {src.role_in_veritas}
                </p>
                <p
                  className="mt-2 text-[11px] leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  <strong>Direitos e uso:</strong> {src.usage_and_copyright_rules}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span
                    className="text-[11px]"
                    style={{ color: "var(--color-text-muted)" }}
                  >
                    Status: {src.availability_status}
                  </span>
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium hover:underline"
                    style={{ color: "var(--color-liturgical)" }}
                  >
                    <span>Visitar fonte</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Créditos das obras artísticas */}
        <div className="space-y-3">
          <h3 className="font-editorial text-xl font-semibold">
            Créditos das Obras Artísticas ({ARTWORK_CREDITS.length} pinturas +{" "}
            {CATHOLIC_AVATARS.length} emblemas)
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {ARTWORK_CREDITS.map((art) => (
              <div
                key={art.file}
                className="rounded-xl border p-3.5 text-xs"
                style={{
                  borderColor: "var(--color-border)",
                  backgroundColor: "var(--color-background)",
                }}
              >
                <p className="font-medium">{art.title}</p>
                <p
                  className="mt-0.5"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  {art.usage}
                </p>
                <p
                  className="mt-1 leading-relaxed"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {art.credit}
                </p>
              </div>
            ))}
          </div>
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Os 14 emblemas da Galeria de Avatares Católicos são composições
            iconográficas vetoriais originais criadas exclusivamente para o
            Projeto Veritas.
          </p>
        </div>

        {/* Política de Privacidade e Termos de Utilização / Direitos Autorais */}
        <div className="grid gap-4 border-t pt-5 md:grid-cols-2" style={{ borderColor: "var(--color-border)" }}>
          <div className="space-y-1.5">
            <h3 className="font-editorial text-lg font-semibold">
              Resumo da Política de Privacidade
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              Em conformidade com a LGPD (Lei nº 13.709/2018), você tem pleno
              direito de consultar, exportar em formato JSON aberto e eliminar
              seu histórico pessoal a qualquer momento. Quando usado sem conta
              em nuvem, seus dados permanecem exclusivamente no seu dispositivo.
              Quando conectado ao Supabase, as tabelas pessoais são isoladas por
              Row Level Security (RLS) vinculado ao seu identificador de usuário.
            </p>
          </div>
          <div className="space-y-1.5">
            <h3 className="font-editorial text-lg font-semibold">
              Termos de Utilização e Direitos Autorais
            </h3>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--color-text-muted)" }}
            >
              O Veritas adota uma trava conservadora de direitos autorais:
              nenhuma obra sem domínio público ou licença comprovada tem seu
              texto integral publicado na web pública. Textos litúrgicos
              oficiais (como Lecionário da CNBB e Liturgia das Horas) são
              referenciados com encaminhamento às fontes oficiais. A leitura
              local de documentos da biblioteca destina-se estritamente ao
              estudo pessoal privado.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function SwitchButton({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors"
      style={{
        backgroundColor: checked
          ? "var(--color-liturgical)"
          : "var(--color-surface-elevated)",
        borderColor: checked ? "var(--color-liturgical)" : "var(--color-border)",
      }}
    >
      <span
        className={cn(
          "inline-block h-4 w-4 rounded-full transition-transform",
          checked ? "translate-x-5" : "translate-x-1"
        )}
        style={{
          backgroundColor: checked
            ? "var(--color-liturgical-on)"
            : "var(--color-text-muted)",
        }}
      />
    </button>
  );
}
