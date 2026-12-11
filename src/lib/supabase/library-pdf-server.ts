import { createClient } from "@supabase/supabase-js";
import { getLibraryPdfPath, LIBRARY_PDF_BUCKET, type LibraryPdfEdition } from "@/config/library-pdfs";

export async function signLibraryPdf(docCode: string, edition: LibraryPdfEdition) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;

  const storage = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  }).storage.from(LIBRARY_PDF_BUCKET);
  const { data, error } = await storage.createSignedUrl(getLibraryPdfPath(docCode, edition), 7200);
  if (error || !data?.signedUrl) return null;

  const signed = new URL(data.signedUrl);
  if (signed.origin !== new URL(url).origin) return null;
  return signed;
}
