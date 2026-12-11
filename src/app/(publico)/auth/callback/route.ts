import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function redirectTo(path: string) {
  return new NextResponse(null, { status: 303, headers: { Location: path, "Cache-Control": "private, no-store" } });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");
  const recovery = type === "recovery" || ["/auth/nova-senha", "/configuracoes"].includes(searchParams.get("next") ?? "");
  const supabase = await createServerSupabaseClient();

  if (supabase) {
    const result = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : tokenHash && (type === "recovery" || type === "email" || type === "signup")
        ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type })
        : null;
    if (result && !result.error && result.data.session) {
      const pkceRecovery = "redirectType" in result.data && result.data.redirectType === "recovery";
      return redirectTo(recovery || pkceRecovery ? "/auth/nova-senha" : "/inicio");
    }
  }

  return redirectTo(recovery ? "/auth/recuperar-senha?erro=link" : "/auth/login?erro=link");
}
