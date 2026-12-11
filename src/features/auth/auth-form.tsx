"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { z } from "zod";
import { createClient } from "@/lib/supabase/client";
import { loginSchema, recoverySchema, registerSchema } from "@/schemas/veritas";

const modes = {
  login: ["Bem-vindo ao Veritas", "", "Entrar"],
  register: ["Comece sua jornada", "", "Criar conta"],
  recovery: ["Recuperar senha", "Informe seu e-mail para receber um link de recuperação.", "Enviar link de recuperação"],
  reset: ["Defina uma nova senha", "Escolha uma senha com pelo menos 8 caracteres.", "Salvar nova senha"],
} as const;

const resetSchema = z.object({
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres.").max(128, "Senha muito longa."),
  confirmPassword: z.string(),
}).refine(({ password, confirmPassword }) => password === confirmPassword, "As senhas não coincidem.");

export function AuthForm({ mode, expired = false }: { mode: keyof typeof modes; expired?: boolean }) {
  const [error, setError] = useState(expired ? "O link é inválido ou expirou. Você pode solicitar outro." : "");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [title, subtitle, action] = modes[mode];

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const schema = { login: loginSchema, register: registerSchema, recovery: recoverySchema, reset: resetSchema }[mode];
    const validation = schema.safeParse(fields);
    if (!validation.success) {
      setError(validation.error.issues[0]?.message ?? "Verifique seus dados.");
      return;
    }

    const supabase = createClient();
    if (!supabase) {
      setError("O acesso à conta está indisponível no momento.");
      return;
    }

    const email = String(fields.email ?? "").trim();
    const password = String(fields.password ?? "");
    const callback = new URL("/auth/callback", window.location.origin);
    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        window.location.replace("/inicio");
        return;
      }

      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: String(fields.displayName).trim() },
            emailRedirectTo: callback.href,
          },
        });
        if (error) throw error;
        if (data.session) {
          window.location.replace("/inicio");
          return;
        }
        setSuccess("Confira seu e-mail para confirmar o cadastro e acessar o Veritas.");
        return;
      }

      if (mode === "recovery") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: callback.href });
        if (error) throw error;
        setSuccess("Se o endereço estiver cadastrado, você receberá o link de recuperação.");
        return;
      }

      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      window.location.replace("/inicio");
    } catch (cause) {
      const code = typeof cause === "object" && cause !== null && "code" in cause ? cause.code : undefined;
      if (code === "invalid_credentials") setError("E-mail ou senha incorretos.");
      else if (code === "email_not_confirmed") setError("Confirme o cadastro no seu e-mail antes de entrar.");
      else if (code === "same_password") setError("Escolha uma senha diferente da anterior.");
      else if (code === "weak_password") setError("Escolha uma senha mais forte.");
      else if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit") setError("Aguarde alguns instantes antes de tentar novamente.");
      else setError("Não foi possível completar o pedido. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="public-auth" aria-labelledby="auth-title">
      <h1 id="auth-title">{title}</h1>
      {subtitle && <p>{subtitle}</p>}

      <form onSubmit={handleSubmit}>
        {mode === "register" && (
          <label>Nome de exibição<input name="displayName" autoComplete="name" maxLength={60} required /></label>
        )}
        {mode !== "reset" && (
          <label>E-mail<input name="email" type="email" autoComplete={mode === "login" ? "username" : "email"} required /></label>
        )}
        {mode !== "recovery" && (
          <label>{mode === "reset" ? "Nova senha" : "Senha"}
            <input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required />
          </label>
        )}
        {(mode === "register" || mode === "reset") && (
          <label>Confirmação de senha<input name="confirmPassword" type="password" autoComplete="new-password" required /></label>
        )}
        <button type="submit" disabled={submitting} className="public-button public-button-primary">
          {submitting ? "Processando…" : action}
        </button>
      </form>

      {error && <p className="public-auth-message" role="alert">{error}</p>}
      {success && <p className="public-auth-message" role="status">{success}</p>}
      {mode === "register" && <p className="public-auth-note">Veja como seus dados são tratados na <Link href="/creditos#privacy-policy">política de privacidade</Link>.</p>}
      <div className="public-auth-links">
        {mode === "login" ? (
          <><p><Link href="/auth/recuperar-senha">Esqueci minha senha</Link></p><p>Ainda sem conta? <Link href="/auth/cadastro">Criar conta</Link></p></>
        ) : <p><Link href="/auth/login">{mode === "register" ? "Já tenho conta" : "Voltar ao login"}</Link></p>}
        <p><Link href="/">Voltar à página inicial</Link></p>
      </div>
    </section>
  );
}
