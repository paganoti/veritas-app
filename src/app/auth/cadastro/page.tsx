import { AuthForm } from "@/features/auth/auth-form";

export const metadata = { title: "Criar conta" };

export default function CadastroPage() {
  return <AuthForm mode="register" />;
}
