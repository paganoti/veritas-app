import { AuthForm } from "@/features/auth/auth-form";

export const metadata = { title: "Recuperar senha" };

export default async function RecuperarSenhaPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  return <AuthForm mode="recovery" expired={(await searchParams).erro === "link"} />;
}
