import { AuthForm } from "@/features/auth/auth-form";
import { getVerifiedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const metadata = { title: "Entrar" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await getVerifiedUser()) redirect("/inicio");
  return <AuthForm mode="login" expired={(await searchParams).erro === "link"} />;
}
