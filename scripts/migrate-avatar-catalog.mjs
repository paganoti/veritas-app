import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const runningOnVercel = process.env.VERCEL === "1";
const productionBuild = runningOnVercel && process.env.VERCEL_ENV === "production";
if (!productionBuild) {
  console.log("Avatar migrations: skipped outside a Vercel production build.");
  process.exit(0);
}

const connectionString = process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL;
if (!connectionString || connectionString.includes("[SENSITIVE]")) {
  throw new Error("Avatar migrations require the production POSTGRES_URL_NON_POOLING or POSTGRES_URL variable.");
}
let ca = process.env.SUPABASE_CA_CERT;
if (!ca) {
  try { ca = await readFile(path.join("supabase", "prod-ca-2021.crt"), "utf8"); }
  catch { ca = undefined; }
}
const databaseUrl = new URL(connectionString);
const sslMode = databaseUrl.searchParams.get("sslmode")?.toLowerCase();
if (!ca && sslMode !== "require") {
  throw new Error("Avatar migrations need SUPABASE_CA_CERT or an explicit sslmode=require database URL.");
}
databaseUrl.searchParams.delete("sslmode");
databaseUrl.searchParams.delete("sslrootcert");

const client = new pg.Client({
  connectionString: databaseUrl.toString(),
  ssl: ca ? { ca, rejectUnauthorized: true } : { rejectUnauthorized: false },
});
await client.connect();
try {
  await client.query("SELECT pg_advisory_lock(hashtextextended('veritas-avatar-migrations', 0))");
  await client.query("CREATE SCHEMA IF NOT EXISTS supabase_migrations");
  await client.query(`
    CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (
      version text PRIMARY KEY,
      statements text[],
      name text
    )
  `);

  const migrationColumns = await client.query(`
    SELECT column_name, is_nullable, column_default, is_identity
    FROM information_schema.columns
    WHERE table_schema = 'supabase_migrations' AND table_name = 'schema_migrations'
  `);
  const columnNames = new Set(migrationColumns.rows.map((column) => column.column_name));
  const files = [
    "202612100004_avatar_catalog.sql",
    "202612100005_avatar_artwork.sql",
  ];

  for (const filename of files) {
    const version = filename.slice(0, 12);
    const name = filename.slice(13, -4);
    const alreadyApplied = await client.query(
      "SELECT 1 FROM supabase_migrations.schema_migrations WHERE version = $1",
      [version],
    );
    if (alreadyApplied.rowCount) {
      console.log(`Avatar migration ${version}: already applied.`);
      continue;
    }

    await client.query("BEGIN");
    try {
      await client.query(await readFile(path.join("supabase", "migrations", filename), "utf8"));
      const values = { version, name, statements: [] };
      const columns = ["version", "statements", "name"].filter((column) => columnNames.has(column));
      const required = migrationColumns.rows.filter((column) =>
        column.is_nullable === "NO" && !column.column_default && column.is_identity !== "YES" && !columns.includes(column.column_name),
      );
      if (required.length) throw new Error("The Supabase migration ledger has an unsupported required column.");
      const placeholders = columns.map((_, index) => `$${index + 1}`);
      await client.query(
        `INSERT INTO supabase_migrations.schema_migrations (${columns.join(", ")}) VALUES (${placeholders.join(", ")})`,
        columns.map((column) => values[column]),
      );
      await client.query("COMMIT");
      console.log(`Avatar migration ${version}: applied and recorded.`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  const catalog = await client.query("SELECT count(*)::int AS total, count(*) FILTER (WHERE is_active)::int AS active FROM public.veritas_avatar_catalog(false)");
  if (catalog.rows[0].total !== 50 || catalog.rows[0].active !== 50) {
    throw new Error(`The production avatar catalog is incomplete (${catalog.rows[0].active}/50 active).`);
  }
  console.log("Production avatar catalog verified: 50 active records.");
} finally {
  await client.query("SELECT pg_advisory_unlock(hashtextextended('veritas-avatar-migrations', 0))").catch(() => {});
  await client.end();
}
