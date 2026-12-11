import type { Metadata } from "next";
import "./globals.css";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";
import { siteUrl } from "@/config/public-site";

export const metadata: Metadata = {
  metadataBase: siteUrl,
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
  return (
    <html
      lang="pt-BR"
      data-theme="light"
      data-liturgical-adapt="true"
      data-liturgical-color={liturgy.colorKey}
      data-font-scale="normal"
      suppressHydrationWarning
    >
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
