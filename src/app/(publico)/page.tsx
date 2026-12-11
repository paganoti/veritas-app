import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LandingPage } from "@/components/landing/landing-page";
import { landingDescription, landingTitle } from "@/config/public-site";
import { getVerifiedUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: { absolute: landingTitle },
  description: landingDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Veritas",
    locale: "pt_BR",
    url: "/",
    title: landingTitle,
    description: landingDescription,
    images: [{ url: "/images/landing/compartilhar.webp", width: 1200, height: 630, alt: "Veritas e uma representação de Nossa Senhora" }],
  },
  twitter: { card: "summary_large_image" },
};

export default async function HomePage() {
  if (await getVerifiedUser()) redirect("/inicio");
  return <LandingPage />;
}