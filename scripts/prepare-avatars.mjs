import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const sourceDirectory = process.argv[2];
if (!sourceDirectory) throw new Error("Informe a pasta dos PNGs aprovados.");

async function readJson(filename) {
  return JSON.parse((await readFile(filename, "utf8")).replace(/^\uFEFF/, ""));
}

const catalog = await readJson("src/config/avatar-catalog.json");
const manifest = await readJson("src/config/avatar-assets.json");
const bySlug = new Map(catalog.map((entry) => [entry.slug, entry]));
const inputs = (await readdir(sourceDirectory)).filter((filename) => path.extname(filename) === ".png");
const files = [];
if (!inputs.length) throw new Error("A pasta não contém PNGs.");

for (const filename of inputs) {
  const slug = path.basename(filename, ".png");
  const entry = bySlug.get(slug);
  if (!entry) throw new Error(`Avatar não registrado: ${slug}`);
  const png = sharp(path.join(sourceDirectory, filename), { limitInputPixels: 24_000_000, failOn: "error" });
  const metadata = await png.metadata();
  if (metadata.format !== "png" || !metadata.hasAlpha || metadata.width !== metadata.height || (metadata.pages ?? 1) !== 1) {
    throw new Error(`PNG quadrado estático com transparência obrigatório: ${filename}`);
  }
  const crop = await png.resize(512, 512, { kernel: "nearest" }).ensureAlpha().raw().toBuffer();
  let clear = 0;
  let opaque = 0;
  for (let offset = 3; offset < crop.length; offset += 4) {
    if (crop[offset] === 0) clear++;
    if (crop[offset] >= 250) opaque++;
  }
  const minimumSilhouette = entry.category === "simbolos" ? 0.04 : 0.15;
  if (clear < 512 * 512 * 0.10 || opaque < 512 * 512 * minimumSilhouette) {
    throw new Error(`Silhueta ou transparência insuficiente: ${filename}`);
  }
  files.push({ entry, crop });
}

for (const { entry, crop } of files) {
  const base = `/avatars/${entry.category}/${entry.slug}.webp`;
  const thumbnails = {};
  for (const size of [32, 64, 128, 256, 512]) {
    const url = size === 512 ? base : `/avatars/thumbnails/${entry.slug}-${size}.webp`;
    const target = path.join(root, "public", url.slice(1));
    await mkdir(path.dirname(target), { recursive: true });
    await sharp(crop, { raw: { width: 512, height: 512, channels: 4 } })
      .resize(size, size, { kernel: "nearest" }).webp({ lossless: true }).toFile(target);
    thumbnails[String(size)] = url;
  }
  manifest[entry.slug] = { image_path: base, thumbnails };
  console.log(entry.label, base);
}

await writeFile("src/config/avatar-assets.json", `${JSON.stringify(manifest, null, 2)}\n`);
const quote = (value) => `'${value.replaceAll("'", "''")}'`;
const sql = Object.entries(manifest).map(([slug, asset]) =>
  `UPDATE veritas_knowledge.avatars SET image_path = ${quote(asset.image_path)}, thumbnails = ${quote(JSON.stringify(asset.thumbnails))}::jsonb, is_active = true WHERE slug = ${quote(slug)} AND (image_path = '' OR image_path LIKE '/avatars/%');`
);
await writeFile("supabase/seed/avatar_assets_seed.sql", `-- Imagens aprovadas da coleção Veritas.\n${sql.join("\n")}\n`);
