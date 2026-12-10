import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseServerConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function createServerSupabaseClient(): Promise<SupabaseClient | null> {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(
          cookiesToSet: Array<{
            name: string;
            value: string;
            options?: CookieOptions;
          }>
        ) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Chamado dentro de Server Component (leitura apenas); middleware atualiza cookies.
          }
        },
      },
    }
  );
}

export async function getCurrentUserContext(): Promise<{
  configured: boolean;
  authenticated: boolean;
  user: {
    id: string;
    email: string;
    displayName: string;
    role: "member" | "editor" | "admin";
  } | null;
}> {
  if (!isSupabaseServerConfigured()) {
    return { configured: false, authenticated: false, user: null };
  }

  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { configured: false, authenticated: false, user: null };
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return { configured: true, authenticated: false, user: null };
    }

    const { data: profile } = await supabase
      .schema("veritas_user")
      .from("profiles")
      .select("display_name, role")
      .eq("user_id", user.id)
      .maybeSingle();

    const role =
      profile?.role === "admin" || profile?.role === "editor"
        ? profile.role
        : "member";

    return {
      configured: true,
      authenticated: true,
      user: {
        id: user.id,
        email: user.email ?? "",
        displayName:
          profile?.display_name ||
          (user.user_metadata?.display_name as string | undefined) ||
          user.email?.split("@")[0] ||
          "Peregrino",
        role,
      },
    };
  } catch {
    return { configured: true, authenticated: false, user: null };
  }
}
