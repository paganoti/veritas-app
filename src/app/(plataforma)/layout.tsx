import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { VeritasProvider } from "@/components/providers/veritas-provider";
import { readVisibleAvatarCatalog } from "@/lib/supabase/avatar-server";
import { getCurrentUserContext } from "@/lib/supabase/server";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const auth = await getCurrentUserContext();
  if (!auth.user) redirect("/auth/login");

  const liturgy = resolveLiturgicalDay(new Date(), process.env.APP_TIMEZONE || "America/Fortaleza");
  const avatarCatalog = await readVisibleAvatarCatalog();

  return (
    <VeritasProvider
      initialLiturgicalColor={liturgy.colorKey}
      supabaseConfigured={auth.configured}
      initialAuthUser={auth.user}
      avatarCatalog={avatarCatalog}
    >
      <AppShell liturgy={liturgy}>{children}</AppShell>
    </VeritasProvider>
  );
}
