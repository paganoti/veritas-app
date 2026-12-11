import { createHash } from "node:crypto";
import { createReadStream, openAsBlob, renameSync, writeFileSync } from "node:fs";
import { readFile, realpath, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const archive = process.argv[2];
if (!archive || archive.startsWith("--")) throw new Error("Informe a pasta raiz que contém os PDFs e veritas-research.");

const options = new Map(process.argv.slice(3).map((argument) => argument.split("=")));
function limit(name, defaultValue) {
  const value = Number(options.get(name) ?? defaultValue);
  if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`Limite inválido: ${name}`);
  return value;
}

const maxTotalBytes = limit("--max-total-bytes", 900_000_000);
const maxFileBytes = limit("--max-file-bytes", 50_000_000);
const bucketName = "veritas-library-pdfs";
const root = await realpath(archive);
const manifestPath = fileURLToPath(new URL("../../src/config/library-pdf-published.json", import.meta.url));
const published = JSON.parse(await readFile(manifestPath, "utf8"));
const reviewed = JSON.parse(await readFile(new URL("../../src/config/library-pdf-editions.json", import.meta.url), "utf8"));
const catalog = (await readFile(path.join(root, "veritas-research", "library", "catalog.jsonl"), "utf8"))
  .split(/\r?\n/).filter((line) => line.trim()).map((line) => JSON.parse(line));

const unique = new Map();
let copies = 0;
for (const doc of catalog) {
  if (!doc.relative_path?.toLowerCase().endsWith(".pdf")) continue;
  copies++;
  if (!/^DOC-\d{4}$/.test(doc.doc_id) || !/^[a-f0-9]{64}$/.test(doc.sha256)) {
    throw new Error(`Código ou hash inválido em ${doc.doc_id}.`);
  }
  if (doc.exact_duplicate_of) continue;

  const archivedName = doc.relative_path.split("::")[1];
  const relative = archivedName
    ? path.join("veritas-research", "cache", "patristica_extracted", path.basename(archivedName))
    : doc.relative_path;
  const file = await realpath(path.resolve(root, relative));
  const resolvedRelative = path.relative(root, file);
  if (path.isAbsolute(resolvedRelative) || resolvedRelative === ".." || resolvedRelative.startsWith(`..${path.sep}`)) {
    throw new Error(`PDF fora do acervo: ${doc.doc_id}`);
  }
  const info = await stat(file);
  if (!info.isFile()) throw new Error(`PDF ausente: ${doc.doc_id}`);
  if (unique.has(doc.sha256)) throw new Error(`Dois registros principais têm o mesmo arquivo: ${doc.doc_id}`);
  unique.set(doc.sha256, { code: doc.doc_id, file, size: info.size, hash: doc.sha256 });
}
const inventory = [...unique.values()];
console.log(JSON.stringify({
  copies,
  unique: inventory.length,
  uniqueBytes: inventory.reduce((sum, entry) => sum + entry.size, 0),
  aboveFileLimit: inventory.filter((entry) => entry.size > maxFileBytes).length,
}));

if (!options.has("--apply")) process.exit(0);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Configure as credenciais de servidor do Supabase.");
const { storage } = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
  global: {
    fetch(input, init) {
      const timeout = AbortSignal.timeout(120_000);
      return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([timeout, init.signal]) : timeout });
    },
  },
});
const buckets = await storage.listBuckets();
if (buckets.error) throw new Error("Não foi possível consultar o armazenamento.");
if (buckets.data.find((bucket) => bucket.id === bucketName)?.public !== false) {
  throw new Error("O bucket existente da biblioteca precisa ser privado.");
}

async function listObjects(bucket, folder = "") {
  const objects = [];
  for (let offset = 0; ; offset += 100) {
    const result = await bucket.list(folder, { limit: 100, offset, sortBy: { column: "name", order: "asc" } });
    if (result.error) throw new Error(`Não foi possível medir o armazenamento em ${folder || "/"}.`);
    for (const item of result.data) {
      const name = folder ? `${folder}/${item.name}` : item.name;
      if (item.id) {
        const size = Number(item.metadata?.size);
        if (!Number.isSafeInteger(size) || size < 0) throw new Error(`Objeto sem tamanho conhecido: ${name}`);
        objects.push([name, size]);
      } else {
        objects.push(...await listObjects(bucket, name));
      }
    }
    if (result.data.length < 100) return objects;
  }
}

let used = 0;
let previouslyUploaded = new Map();
for (const bucketInfo of buckets.data) {
  const files = await listObjects(storage.from(bucketInfo.id));
  if (bucketInfo.id === bucketName) previouslyUploaded = new Map(files);
  used += files.reduce((sum, entry) => sum + entry[1], 0);
}
console.log(`Uso inicial: ${used} bytes. Teto desta importação: ${maxTotalBytes} bytes.`);

const storageBucket = storage.from(bucketName);
const checked = { ...published };
function checkpoint() {
  const tempFile = `${manifestPath}.tmp`;
  const ordered = Object.fromEntries(Object.entries(checked).sort(([left], [right]) => left.localeCompare(right)));
  writeFileSync(tempFile, JSON.stringify(ordered, null, 2) + "\n", "utf8");
  renameSync(tempFile, manifestPath);
}

const priorityCodes = ["DOC-0106", "DOC-0109", "DOC-0568"];
const priority = new Map(priorityCodes.map((code, index) => [code, index]));
const pending = inventory
  .filter((entry) => !reviewed[entry.code])
  .map((entry) => ({ ...entry, object: `editions/${entry.hash}.pdf` }))
  .sort((left, right) => (priority.get(left.code) ?? priority.size) - (priority.get(right.code) ?? priority.size)
    || left.size - right.size || left.code.localeCompare(right.code));

const selected = [];
let pendingBytes = 0;
for (const entry of pending) {
  const existingSize = previouslyUploaded.get(entry.object);
  if (existingSize === entry.size && checked[entry.code] === entry.hash) continue;
  if (existingSize === undefined && (entry.size > maxFileBytes || used + pendingBytes + entry.size > maxTotalBytes)) continue;
  if (existingSize === undefined) pendingBytes += entry.size;
  selected.push(entry);
}

console.log(`Lote selecionado: ${selected.length} arquivos, ${pendingBytes} bytes novos.`);
async function uploadAndCheck(entry) {
  if (!previouslyUploaded.has(entry.object)) {
    const hash = createHash("sha256");
    for await (const chunk of createReadStream(entry.file)) hash.update(chunk);
    if (hash.digest("hex") !== entry.hash) throw new Error("O conteúdo local não coincide com o catálogo.");
    const file = await openAsBlob(entry.file, { type: "application/pdf" });
    const { error } = await storageBucket.upload(entry.object, file, { contentType: "application/pdf", upsert: false });
    if (error && !/already exists|duplicate/i.test(error.message)) throw new Error(error.message);
    previouslyUploaded.set(entry.object, file.size);
  }

  const { data, error } = await storageBucket.createSignedUrl(entry.object, 180);
  if (error || !data?.signedUrl) throw new Error("Não foi possível validar a leitura do PDF.");
  const response = await fetch(data.signedUrl, { headers: { Range: "bytes=0-4" }, signal: AbortSignal.timeout(30_000) });
  const range = response.headers.get("content-range");
  if (response.status !== 206 || range !== `bytes 0-4/${entry.size}` || (await response.text()) !== "%PDF-") {
    await response.body?.cancel().catch(() => {});
    throw new Error("O PDF remoto não confirmou o formato e o tamanho esperados.");
  }
  checked[entry.code] = entry.hash;
  checkpoint();
}

let next = 0;
let finished = 0;
const failures = [];
async function worker() {
  while (next < selected.length) {
    const entry = selected[next++];
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        await uploadAndCheck(entry);
        finished++;
        if (finished % 25 === 0 || finished === selected.length) {
          console.log(`${finished}/${selected.length} PDFs deste lote disponíveis.`);
        }
        break;
      } catch (error) {
        if (attempt === 3) {
          failures.push(entry.code);
          console.error(`${entry.code}: ${error.message}`);
        } else {
          await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
        }
      }
    }
  }
}
await Promise.all(Array.from({ length: Math.min(8, selected.length) }, worker));
console.log(JSON.stringify({
  added: finished,
  published: Object.keys(reviewed).length + Object.keys(checked).length,
  pending: unique.size - Object.keys(reviewed).length - Object.keys(checked).length,
  failures,
}));
if (failures.length > 0) process.exitCode = 1;
