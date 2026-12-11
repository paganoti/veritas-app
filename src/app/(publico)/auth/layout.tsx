import type { Metadata } from "next";
import { PublicDocument } from "@/components/landing/public-document";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <PublicDocument>{children}</PublicDocument>;
}
