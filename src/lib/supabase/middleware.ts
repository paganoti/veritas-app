import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const privatePages = new Set([
  "admin", "apologetica", "biblioteca", "busca", "catecismos", "configuracoes",
  "conhecimento", "exame-de-consciencia", "inicio", "liturgia", "minha-colecao",
  "oracoes", "rosario", "santos",
]);

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const privatePage = privatePages.has(request.nextUrl.pathname.split("/")[1]);

  function enforceAccess(hasSession: boolean) {
    if (!privatePage) return supabaseResponse;

    const response = hasSession
      ? supabaseResponse
      : NextResponse.redirect(new URL("/auth/login", request.url));
    if (!hasSession) {
      for (const cookie of supabaseResponse.cookies.getAll()) response.cookies.set(cookie);
    }
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    return enforceAccess(false);
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(
        cookiesToSet: Array<{
          name: string;
          value: string;
          options?: CookieOptions;
        }>
      ) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const { data, error } = await supabase.auth.getUser();
  return enforceAccess(!error && Boolean(data.user));
}
