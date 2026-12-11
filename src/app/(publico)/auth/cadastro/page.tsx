import { AuthForm } from "@/features/auth/auth-form";
import { getVerifiedUser } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export const metadata = { title: "Criar conta" };

export default async function CadastroPage() {
  if (await getVerifiedUser()) redirect("/inicio");
  return <AuthForm mode="register" />;
}
