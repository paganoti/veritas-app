import { AuthForm } from "@/features/auth/auth-form";

export const metadata = { title: "Recuperar senha" };

export default function RecuperarSenhaPage() {
  return <AuthForm mode="recovery" />;
}
