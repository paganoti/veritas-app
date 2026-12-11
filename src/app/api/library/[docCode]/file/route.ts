import fs from "fs";
import { NextRequest, NextResponse } from "next/server";
import { getVerifiedUser } from "@/lib/supabase/server";
import {
  getDocumentByCode,
  resolveLocalPdfFilePath,
} from "@/repositories/research-repository";

/**
 * Entrega sob demanda o PDF apenas quando o modo pessoal local está habilitado
 * (`VERITAS_LOCAL_LIBRARY_ENABLED=true`). Em produção (Vercel / público),
 * bloqueia qualquer obra protegida (`can_publish_full_text = false`) com HTTP 403.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ docCode: string }> }
) {
  if (!await getVerifiedUser()) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  const { docCode } = await context.params;
  if (!/^DOC-\d{4}$/.test(docCode)) {
    return NextResponse.json(
      { error: "Código de documento inválido." },
      { status: 400 }
    );
  }

  const doc = getDocumentByCode(docCode);
  if (!doc) {
    return NextResponse.json(
      { error: "Documento não encontrado no catálogo." },
      { status: 404 }
    );
  }

  const localPath = resolveLocalPdfFilePath(docCode);
  if (!localPath) {
    return NextResponse.json(
      {
        error:
          "Leitura integral indisponível neste ambiente. Esta obra possui restrição de direitos autorais para distribuição pública ou exige leitura pessoal local autorizada.",
        copyrightStatus: doc.copyright_status,
      },
      { status: 403 }
    );
  }

  const buffer = fs.readFileSync(localPath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${doc.doc_id}.pdf"`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
