import { redirect } from "next/navigation";
import { AuthForm } from "@/features/auth/auth-form";
import { getVerifiedUser } from "@/lib/supabase/server";

export const metadata = { title: "Definir nova senha" };

export default async function ResetPasswordPage() {
  if (!await getVerifiedUser()) redirect("/auth/recuperar-senha?erro=link");
  return <AuthForm mode="reset" />;
}
