import { NextRequest, NextResponse } from "next/server";
import { getLibraryPdfEdition } from "@/config/library-pdfs";
import { signLibraryPdf } from "@/lib/supabase/library-pdf-server";
import { getVerifiedUser } from "@/lib/supabase/server";
import { getDocumentByCode } from "@/repositories/research-repository";

const headers = { "Cache-Control": "private, no-store" };

function failure(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers });
}

export async function GET(request: NextRequest, context: { params: Promise<{ docCode: string }> }) {
  if (!await getVerifiedUser()) return failure("Entre na sua conta para ler o PDF.", 401);

  const { docCode } = await context.params;
  if (!/^DOC-\d{4}$/.test(docCode)) return failure("Código de documento inválido.", 400);

  const doc = getDocumentByCode(docCode);
  if (!doc) return failure("Documento não encontrado no catálogo.", 404);

  const editionCode = doc.exact_duplicate_of ?? doc.doc_id;
  const edition = getLibraryPdfEdition(editionCode);
  if (!doc.can_publish_full_text || !edition) {
    return failure("Esta edição ainda não está disponível para leitura integral no Veritas.", 403);
  }

  try {
    const signed = await signLibraryPdf(editionCode, edition);
    if (!signed) return failure("O PDF está temporariamente indisponível. Tente novamente em instantes.", 503);
    if (request.nextUrl.searchParams.get("format") === "json") {
      return NextResponse.json({ url: signed.href }, { headers });
    }
    return NextResponse.redirect(signed, { status: 307, headers });
  } catch {
    return failure("Não foi possível conectar ao acervo digital. Tente novamente em instantes.", 503);
  }
}