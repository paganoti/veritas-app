import type { Metadata } from "next";
import "./globals.css";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";
import { getCurrentUserContext } from "@/lib/supabase/server";
import { VeritasProvider } from "@/components/providers/veritas-provider";
import { AppShell } from "@/components/layout/app-shell";

export const metadata: Metadata = {
  title: {
    default: "Veritas — Formação Católica, Doutrina e Vida Espiritual",
    template: "%s · Veritas",
  },
  description:
    "Plataforma católica de formação diária, aprofundamento doutrinário, história da Igreja, catecismos, biblioteca histórica e vida de oração.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const liturgy = resolveLiturgicalDay(
    new Date(),
    process.env.APP_TIMEZONE || "America/Fortaleza"
  );
  const authCtx = await getCurrentUserContext();

  return (
    <html
      lang="pt-BR"
      data-theme="light"
      data-liturgical-adapt="true"
      data-liturgical-color={liturgy.colorKey}
      data-font-scale="normal"
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          href="/fonts/instrument-sans/latin-normal.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen antialiased">
        <VeritasProvider
          initialLiturgicalColor={liturgy.colorKey}
          supabaseConfigured={authCtx.configured}
          initialAuthUser={authCtx.user}
        >
          <AppShell liturgy={liturgy}>{children}</AppShell>
        </VeritasProvider>
      </body>
    </html>
  );
}
