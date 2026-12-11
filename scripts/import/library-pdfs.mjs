import { createHash } from "node:crypto";
import { createReadStream, openAsBlob } from "node:fs";
import { open, readFile, realpath } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const bucketName = "veritas-library-pdfs";
const archive = process.argv[2];
const apply = process.argv.includes("--apply");
if (!archive || archive.startsWith("--")) {
  throw new Error("Informe a pasta raiz que contém os PDFs e veritas-research.");
}

const root = await realpath(archive);
const editions = JSON.parse(await readFile(new URL("../../src/config/library-pdf-editions.json", import.meta.url), "utf8"));
const metadata = await readFile(path.join(root, "veritas-research", "library", "catalog.jsonl"), "utf8");
const catalog = new Map(metadata.split(/\r?\n/).filter((line) => line.trim()).map((line) => {
  const doc = JSON.parse(line);
  return [doc.doc_id, doc];
}));

const files = [];
for (const [code, edition] of Object.entries(editions)) {
  if (!/^DOC-\d{4}$/.test(code) || !/^[a-f0-9]{64}$/.test(edition.sha256) || !edition.credit || !edition.sourceUrl) {
    throw new Error(`Registro de edição incompleto: ${code}.`);
  }
  const doc = catalog.get(code);
  if (!doc?.relative_path || doc.sha256 !== edition.sha256) {
    throw new Error(`A edição revisada não corresponde ao catálogo local: ${code}.`);
  }
  const file = await realpath(path.resolve(root, doc.relative_path));
  const relative = path.relative(root, file);
  if (path.isAbsolute(relative) || relative === ".." || relative.startsWith(`..${path.sep}`) || path.extname(file).toLowerCase() !== ".pdf") {
    throw new Error(`O PDF de ${code} está fora da pasta do acervo ou é inválido.`);
  }
  const handle = await open(file);
  const header = Buffer.alloc(5);
  try {
    await handle.read(header, 0, 5, 0);
  } finally {
    await handle.close();
  }
  if (header.toString() !== "%PDF-") throw new Error(`Arquivo inválido para ${code}.`);

  const hash = createHash("sha256");
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  if (hash.digest("hex") !== edition.sha256) throw new Error(`O conteúdo de ${code} difere da edição revisada.`);
  files.push({ code, file, object: `${code}/${edition.sha256}.pdf`, sha256: edition.sha256 });
  console.log(`${code} · ${doc.title} · ${edition.license}`);
}

if (!apply) {
  console.log(`${files.length} arquivos conferidos. Use --apply para enviá-los.`);
  process.exit(0);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Configure a URL do Supabase e a credencial de servidor no ambiente.");

const { storage } = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const existing = await storage.getBucket(bucketName);
if (existing.error) {
  if (!/not found/i.test(existing.error.message)) throw new Error(`Não foi possível consultar o bucket: ${existing.error.message}`);
  const result = await storage.createBucket(bucketName, { public: false, allowedMimeTypes: ["application/pdf"] });
  if (result.error) throw new Error(`Não foi possível criar o bucket: ${result.error.message}`);
} else if (existing.data.public) {
  throw new Error("O bucket da biblioteca precisa ser privado.");
}

const bucket = storage.from(bucketName);
for (const entry of files) {
  const body = await openAsBlob(entry.file, { type: "application/pdf" });
  const { error } = await bucket.upload(entry.object, body, { contentType: "application/pdf", upsert: false });
  if (error && !/already exists|duplicate/i.test(error.message)) {
    throw new Error(`Envio de ${entry.code} falhou: ${error.message}`);
  }

  const signed = await bucket.createSignedUrl(entry.object, 180);
  if (signed.error) throw new Error(`O Storage não abriu ${entry.code}: ${signed.error.message}`);
  const response = await fetch(signed.data.signedUrl);
  if (!response.ok || !response.body || !response.headers.get("content-type")?.startsWith("application/pdf")) {
    throw new Error(`Falha na verificação do PDF de ${entry.code} no Storage.`);
  }
  const hash = createHash("sha256");
  for await (const chunk of response.body) hash.update(chunk);
  if (hash.digest("hex") !== entry.sha256) throw new Error(`O PDF remoto de ${entry.code} difere da edição revisada.`);

  const range = await fetch(signed.data.signedUrl, { headers: { Range: "bytes=0-4" } });
  if (range.status !== 206 || (await range.text()) !== "%PDF-") {
    throw new Error(`O Storage não aceitou a leitura em partes de ${entry.code}.`);
  }
  console.log(`${entry.code} armazenado e conferido (${body.size.toLocaleString("pt-BR")} bytes).`);
}
