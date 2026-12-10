import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";

const connectionString = process.env.SUPABASE_DB_URL || process.env.POSTGRES_URL_NON_POOLING;
if (!connectionString || connectionString.includes("[SENSITIVE]")) {
  throw new Error("Configure SUPABASE_DB_URL ou POSTGRES_URL_NON_POOLING com a conexão PostgreSQL de sessão.");
}
const ca = process.env.SUPABASE_CA_CERT?.replaceAll("\\n", "\n") ||
  await readFile(path.join("supabase", "prod-ca-2021.crt"), "utf8").catch(() => {
    throw new Error("Configure SUPABASE_CA_CERT ou salve o certificado CA do banco em supabase/prod-ca-2021.crt.");
  });
const databaseUrl = new URL(connectionString);
for (const option of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey"]) {
  databaseUrl.searchParams.delete(option);
}

const client = new pg.Client({
  connectionString: databaseUrl.toString(),
  ssl: { ca, rejectUnauthorized: true },
  connectionTimeoutMillis: 15_000,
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
      const sql = await readFile(path.join("supabase", "migrations", filename), "utf8");
      await client.query(sql);
      const values = { version, name, statements: [sql] };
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

  const catalog = await client.query("SELECT count(*)::int AS active FROM public.veritas_avatar_catalog(false)");
  console.log(`Avatares ativos no catálogo: ${catalog.rows[0].active}.`);
} finally {
  await client.query("SELECT pg_advisory_unlock(hashtextextended('veritas-avatar-migrations', 0))").catch(() => {});
  await client.end();
}
