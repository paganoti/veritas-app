"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AVATAR_CATEGORIES, AVATAR_CODE, type AvatarRecord } from "@/config/avatars";
import { UserAvatar } from "@/components/ui/user-avatar";

const fieldClass = "veritas-surface min-h-10 w-full rounded-lg px-3 py-2 text-sm";
const actionClass = "veritas-btn-secondary inline-flex items-center px-3 py-2 text-sm";

function freshAvatar(rows: AvatarRecord[]): AvatarRecord {
  const next = Math.max(150, ...rows.map((row) => Number(row.avatar_code.slice(4)) || 0)) + 1;
  return {
    avatar_code: `AVT-${next}`, slug: "", label: "", category: "santos", description: "",
    image_path: "", thumbnails: {}, saint_code: null, search_keywords: [],
    is_active: false, sort_order: (rows.at(-1)?.sort_order ?? 0) + 1,
  };
}

async function saveAvatar(avatar: AvatarRecord, image?: File) {
  const body = new FormData();
  body.set("avatar", JSON.stringify(avatar));
  if (image) body.set("image", image);
  const response = await fetch("/api/avatars/admin", { method: "PUT", body });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? "Não foi possível salvar o avatar.");
  return result.avatar as AvatarRecord;
}

export function AvatarManagement() {
  const [rows, setRows] = useState<AvatarRecord[]>([]);
  const [draft, setDraft] = useState<AvatarRecord>();
  const [image, setImage] = useState<File>();
  const [imagePreview, setImagePreview] = useState("");
  const [importFile, setImportFile] = useState<File>();
  const [importImages, setImportImages] = useState<File[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const router = useRouter();

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/avatars/admin", { signal: controller.signal }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setRows(result.avatars);
    }).catch((cause) => {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Catálogo indisponível.");
    }).finally(() => {
      if (!controller.signal.aborted) setBusy(false);
    });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!image) { setImagePreview(""); return; }
    const url = URL.createObjectURL(image);
    setImagePreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  function edit(record: AvatarRecord) {
    setDraft(record);
    setImage(undefined);
    setError("");
    setStatus("");
  }

  function update(field: Partial<AvatarRecord>) {
    setDraft((value) => value ? { ...value, ...field } : value);
  }

  function storeRow(row: AvatarRecord) {
    setRows((current) => [...current.filter((item) => item.avatar_code !== row.avatar_code), row]
      .sort((first, second) => first.sort_order - second.sort_order));
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!draft || busy) return;
    setBusy(true);
    setError("");
    try {
      const saved = await saveAvatar(draft, image);
      storeRow(saved);
      edit(saved);
      setStatus("Avatar salvo.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }

  async function importBatch() {
    if (!importFile || busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    let count = 0;
    try {
      if (importFile.size > 1_048_576) throw new Error("Use um manifesto JSON de até 1 MB.");
      const entries: (Partial<AvatarRecord> & { arquivo?: string })[] = JSON.parse(await importFile.text());
      if (!Array.isArray(entries) || entries.length === 0 || entries.length > 200 ||
        entries.some((item) => !item || typeof item.avatar_code !== "string" || !AVATAR_CODE.test(item.avatar_code)) ||
        new Set(entries.map((item) => item.avatar_code)).size !== entries.length) {
        throw new Error("Use uma lista de até 200 avatares com códigos válidos e distintos.");
      }
      const byName = new Map(importImages.map((file) => [file.name, file]));
      for (const item of entries) {
        if (item.arquivo && !byName.has(item.arquivo)) throw new Error(`Selecione também o arquivo ${item.arquivo}.`);
      }
      for (const entry of entries) {
        const previous = rows.find((row) => row.avatar_code === entry.avatar_code);
        const row = await saveAvatar({ ...(previous ?? freshAvatar(rows)), ...entry },
          entry.arquivo ? byName.get(entry.arquivo) : undefined);
        storeRow(row);
        count++;
        setStatus(`${count}/${entries.length} avatares importados.`);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Não foi possível importar o lote.");
    } finally {
      if (count) router.refresh();
      setBusy(false);
    }
  }

  return (
    <section aria-label="Gerenciamento de avatares" className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-editorial text-2xl font-semibold">Avatares oficiais</h2>
        <button type="button" className={actionClass} disabled={busy} onClick={() => edit(freshAvatar(rows))}>Novo avatar</button>
      </div>
      {status && <p role="status" className="text-sm">{status}</p>}
      {error && <p role="alert" className="text-sm font-medium">{error}</p>}
      {busy && !status && <p role="status" className="text-sm">Carregando…</p>}

      {draft && (
        <form onSubmit={submit} className="veritas-card space-y-4 p-4">
          <div className="flex items-center gap-3">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={imagePreview} alt="Prévia da imagem enviada" className="h-16 w-16 rounded-lg object-contain" />
            ) : draft.image_path ? <UserAvatar avatar={draft} size={64} name="Prévia do avatar" /> : <p className="text-sm">Imagem ausente</p>}
            <label className="grid gap-1 text-sm">Imagem oficial<input type="file" accept="image/png,image/webp" onChange={(e) => setImage(e.target.files?.[0])} /></label>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1 text-sm">Código<input className={fieldClass} required readOnly={rows.some((row) => row.avatar_code === draft.avatar_code)} value={draft.avatar_code} onChange={(e) => update({ avatar_code: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">Nome<input className={fieldClass} required value={draft.label} onChange={(e) => update({ label: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">Nome do arquivo<input className={fieldClass} required value={draft.slug} onChange={(e) => update({ slug: e.target.value })} /></label>
            <label className="grid gap-1 text-sm">Categoria<select className={fieldClass} value={draft.category} onChange={(e) => update({ category: e.target.value as AvatarRecord["category"] })}>{Object.entries(AVATAR_CATEGORIES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
            <label className="grid gap-1 text-sm">Código do santo<input className={fieldClass} placeholder="SNT-020" value={draft.saint_code ?? ""} onChange={(e) => update({ saint_code: e.target.value || null })} /></label>
            <label className="grid gap-1 text-sm">Ordem<input className={fieldClass} type="number" min={0} value={draft.sort_order} onChange={(e) => update({ sort_order: Number(e.target.value) })} /></label>
            <label className="grid gap-1 text-sm">Palavras-chave separadas por vírgulas<input className={fieldClass} key={draft.avatar_code} defaultValue={draft.search_keywords.join(", ")} onChange={(e) => update({ search_keywords: e.target.value.split(",").map((word) => word.trim()).filter(Boolean) })} /></label>
            <label className="grid gap-1 text-sm">Descrição<input className={fieldClass} value={draft.description} onChange={(e) => update({ description: e.target.value })} /></label>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={draft.is_active} onChange={(e) => update({ is_active: e.target.checked })} /> Disponível na galeria</label>
          <div className="flex gap-2">
            <button type="submit" disabled={busy} className="veritas-btn-primary px-3 py-2 text-sm">Salvar avatar</button>
            <button type="button" onClick={() => setDraft(undefined)} className={actionClass}>Cancelar</button>
          </div>
        </form>
      )}

      <details className="veritas-card space-y-3 p-4">
        <summary className="cursor-pointer font-medium">Importar avatares em lote</summary>
        <p className="text-xs">Use um JSON com os campos do catálogo. Para enviar imagens, informe o nome de cada arquivo em `arquivo`.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">Manifesto JSON<input type="file" accept="application/json,.json" onChange={(e) => setImportFile(e.target.files?.[0])} /></label>
          <label className="grid gap-1 text-sm">Imagens do lote<input type="file" accept="image/png,image/webp" multiple onChange={(e) => setImportImages(Array.from(e.target.files ?? []))} /></label>
        </div>
        <button type="button" disabled={busy || !importFile} className={actionClass} onClick={() => void importBatch()}>Importar lote</button>
      </details>

      <ul className="divide-y divide-[var(--color-hairline)]">
        {rows.map((row) => (
          <li key={row.avatar_code} className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              {row.image_path && <UserAvatar avatar={row} size={40} name="" />}
              <div>
                <p className="text-sm font-medium">{row.label}</p>
                <p className="text-xs">{row.avatar_code} · {row.is_active ? "Ativo" : "Inativo"}{!row.image_path && " · Imagem ausente"}</p>
              </div>
            </div>
            <button type="button" disabled={busy} onClick={() => edit(row)} className={actionClass} aria-label={`Editar ${row.label}`}>Editar</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
