"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useVeritas } from "@/components/providers/veritas-provider";
import { UserAvatar } from "@/components/ui/user-avatar";
import { AVATAR_CATEGORIES, avatarSearchText, DEFAULT_AVATAR_CODE, type AvatarCategory } from "@/config/avatars";
import { validateAvatarFile } from "@/lib/avatar-file";
import { cn, normalizeText } from "@/lib/utils";

type Draft = { kind: "official"; code: string } | { kind: "custom" } | { kind: "default" };
const PAGE_SIZE = 48;
const CROP_SIZE = 256;

export function AvatarPicker({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const { avatarCatalog, preferences, authUser, setProfileAvatar, hydrated } = useVeritas();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const chooser = useRef<HTMLInputElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<AvatarCategory | "all">("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [bitmap, setBitmap] = useState<ImageBitmap | null>(null);
  const [zoom, setZoom] = useState(100);
  const [horizontal, setHorizontal] = useState(50);
  const [vertical, setVertical] = useState(50);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(normalizeText(search));
      setVisible(PAGE_SIZE);
    }, 160);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => () => bitmap?.close(), [bitmap]);

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (draft?.kind !== "custom" || !bitmap || !ctx) return;
    const edge = Math.min(bitmap.width, bitmap.height) * 100 / zoom;
    const x = (bitmap.width - edge) * horizontal / 100;
    const y = (bitmap.height - edge) * vertical / 100;
    ctx.clearRect(0, 0, CROP_SIZE, CROP_SIZE);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, x, y, edge, edge, 0, 0, CROP_SIZE, CROP_SIZE);
  }, [bitmap, draft?.kind, zoom, horizontal, vertical]);

  const indexed = useMemo(() => avatarCatalog.map((avatar) => ({
    avatar,
    searchText: avatarSearchText(avatar),
  })), [avatarCatalog]);
  const matches = indexed.filter(({ avatar, searchText }) =>
    (category === "all" || avatar.category === category) &&
    query.split(" ").every((word) => searchText.includes(word))
  );
  const previewCode = draft?.kind === "official" ? draft.code : DEFAULT_AVATAR_CODE;
  const previewName = avatarCatalog.find((avatar) => avatar.avatar_code === previewCode)?.label;

  async function selectFile(file?: File) {
    if (!file) return;
    setReading(true);
    setError("");
    try {
      await validateAvatarFile(file);
      const decoded = await createImageBitmap(file);
      if (decoded.width * decoded.height > 24_000_000) {
        decoded.close();
        throw new Error("Escolha uma imagem de até 24 megapixels.");
      }
      setBitmap(decoded);
      setZoom(100);
      setHorizontal(50);
      setVertical(50);
      setDraft({ kind: "custom" });
    } catch (cause) {
      setError(cause instanceof Error && cause.message.startsWith("Escolha")
        ? cause.message : "Não foi possível ler a imagem escolhida.");
    } finally {
      setReading(false);
      if (chooser.current) chooser.current.value = "";
    }
  }

  async function save() {
    if (!draft || saving || reading || !hydrated) return;
    setSaving(true);
    setError("");
    try {
      const code = draft.kind === "official" ? draft.code : DEFAULT_AVATAR_CODE;
      const image = draft.kind === "custom"
        ? await new Promise<Blob>((resolve, reject) => {
            const selectedCanvas = canvas.current;
            if (!selectedCanvas) return reject(new Error("A imagem ainda não está pronta."));
            selectedCanvas.toBlob((file) => file ? resolve(file) : reject(new Error("Não foi possível preparar o recorte.")), "image/webp", 0.86);
          })
        : null;
      if (authUser) {
        const form = new FormData();
        form.set("kind", draft.kind);
        if (draft.kind === "official") form.set("code", code);
        if (image) form.set("image", image, "avatar.webp");
        const response = await fetch("/api/avatars/me", { method: "PUT", body: form });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Não foi possível salvar na sua conta.");
        setProfileAvatar(result.avatarCode, result.customAvatarUrl);
        router.refresh();
      } else {
        const url = image ? await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Não foi possível preparar a imagem."));
          reader.readAsDataURL(image);
        }) : null;
        setProfileAvatar(code, url);
      }
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível salvar o avatar.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="avatar-picker-title"
      onCancel={(event) => { event.preventDefault(); if (!saving && !reading) onClose(); }}
      className="fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-6xl overflow-y-auto overscroll-contain rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-lg backdrop:bg-black/50"
    >
      <div className="space-y-5 p-4 sm:p-6">
        <header className="flex items-start justify-between gap-3">
          <h2 id="avatar-picker-title" className="font-editorial text-2xl font-bold sm:text-3xl">Escolha seu avatar</h2>
          <button type="button" onClick={onClose} disabled={saving || reading} aria-label="Fechar galeria" className="veritas-btn-ghost grid h-11 w-11 place-items-center">
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-wrap items-center gap-5 border-y border-[var(--color-hairline)] py-4">
          <div className="flex items-center gap-3">
            <UserAvatar size={64} name="" eager />
            <span className="text-sm font-medium">Avatar atual</span>
          </div>
          {draft && draft.kind !== "custom" && (
            <div className="flex items-center gap-3">
              <UserAvatar code={previewCode} customUrl={null} size={64} name="" eager />
              <div><span className="text-sm font-medium">Prévia</span><p className="text-xs">{previewName ?? "Avatar padrão"}</p></div>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <input ref={chooser} type="file" accept="image/png,image/jpeg,image/webp" aria-label="Arquivo do avatar" className="hidden" onChange={(event) => void selectFile(event.target.files?.[0])} />
            <button type="button" onClick={() => chooser.current?.click()} disabled={reading || saving} className="veritas-btn-secondary inline-flex items-center gap-2 px-3 py-2 text-sm">
              <Upload size={16} aria-hidden="true" /> {reading ? "Carregando imagem…" : "Enviar imagem personalizada"}
            </button>
            {preferences.customAvatarDataUrl && (
              <button type="button" disabled={saving || reading} onClick={() => setDraft({ kind: "default" })} className="veritas-btn-ghost px-3 py-2 text-sm">
                Remover imagem personalizada
              </button>
            )}
          </div>
        </div>

        {draft?.kind === "custom" && (
          <div className="veritas-card flex flex-wrap items-center gap-4 p-4">
            <canvas ref={canvas} width={CROP_SIZE} height={CROP_SIZE} role="img" aria-label="Prévia do recorte quadrado" className="h-32 w-32 rounded-lg bg-[var(--color-surface-elevated)]" />
            <div className="grid gap-3 text-sm">
              <label className="grid">Zoom<input type="range" min="100" max="300" value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></label>
              <label className="grid">Posição horizontal<input type="range" min="0" max="100" value={horizontal} onChange={(e) => setHorizontal(Number(e.target.value))} /></label>
              <label className="grid">Posição vertical<input type="range" min="0" max="100" value={vertical} onChange={(e) => setVertical(Number(e.target.value))} /></label>
            </div>
          </div>
        )}

        <label className="grid gap-1 text-sm font-medium">
          Buscar avatar
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} className="veritas-surface min-h-11 rounded-lg px-3 font-normal" />
        </label>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Categorias de avatares">
          {Object.entries({ all: "Todos", ...AVATAR_CATEGORIES }).map(([key, label]) => (
            <button key={key} type="button" aria-pressed={category === key} onClick={() => {
              setCategory(key as AvatarCategory | "all");
              setVisible(PAGE_SIZE);
            }} className="veritas-option-btn px-3 py-2 text-xs font-medium" data-selected={category === key}>
              {label}
            </button>
          ))}
        </div>

        {matches.length === 0 ? (
          <p role="status" className="py-3 text-sm text-[var(--color-text-muted)]">
            {avatarCatalog.length ? "Nenhum avatar encontrado." : "A coleção de pixel art está em preparação."}
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-2 min-[375px]:grid-cols-3 sm:gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
            {matches.slice(0, visible).map(({ avatar }) => {
              const selected = draft?.kind === "official"
                ? draft.code === avatar.avatar_code
                : !draft && !preferences.customAvatarDataUrl && preferences.avatarCode === avatar.avatar_code;
              return (
                <li key={avatar.avatar_code}>
                  <button type="button" aria-pressed={selected} disabled={saving || reading}
                    data-selected={selected} onClick={() => { setDraft({ kind: "official", code: avatar.avatar_code }); setError(""); }}
                    className={cn("veritas-option-btn group relative flex h-full w-full flex-col items-center gap-2 rounded-xl px-1.5 py-3 text-center text-xs font-medium")}>
                    <UserAvatar avatar={avatar} size={80} name="" framed={false} className="max-w-full motion-safe:transition-transform motion-safe:group-hover:scale-105" />
                    <span className="text-pretty">{avatar.label}</span>
                    {selected && <Check className="absolute right-1.5 top-1.5 h-4 w-4 text-[var(--color-liturgical)]" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        {matches.length > visible && <button type="button" className="veritas-btn-secondary px-3 py-2 text-sm" onClick={() => setVisible((count) => count + PAGE_SIZE)}>Carregar mais</button>}
        {error && <p role="alert" className="text-sm font-medium">{error}</p>}
        <footer className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-[var(--color-hairline)] bg-[var(--color-surface)] py-3">
          <button type="button" disabled={saving || reading} className="veritas-btn-secondary px-4 py-2 text-sm" onClick={onClose}>Cancelar</button>
          <button type="button" disabled={!draft || !hydrated || saving || reading} className="veritas-btn-primary px-4 py-2 text-sm" onClick={() => void save()}>
            {saving ? "Salvando…" : "Salvar alterações"}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
