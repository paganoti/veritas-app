"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Lock, Mail, User } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { loginSchema, recoverySchema, registerSchema } from "@/schemas/veritas";

export function AuthForm({
  mode,
}: {
  mode: "login" | "register" | "recovery";
}) {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (mode === "login") {
      const check = loginSchema.safeParse({ email, password });
      if (!check.success) {
        setError(check.error.issues[0]?.message ?? "Verifique seus dados.");
        return;
      }
    } else if (mode === "register") {
      const check = registerSchema.safeParse({
        displayName,
        email,
        password,
        confirmPassword,
      });
      if (!check.success) {
        setError(check.error.issues[0]?.message ?? "Verifique seus dados.");
        return;
      }
    } else {
      const check = recoverySchema.safeParse({ email });
      if (!check.success) {
        setError(check.error.issues[0]?.message ?? "Informe um e-mail válido.");
        return;
      }
    }

    if (!configured) {
      setError(
        "Supabase Auth ainda não está configurado neste ambiente (.env.local sem NEXT_PUBLIC_SUPABASE_URL). Configure as credenciais conforme docs/DEPLOYMENT.md para ativar o login na nuvem — você pode continuar utilizando todas as funcionalidades no modo pessoal local."
      );
      return;
    }

    const supabase = createClient();
    if (!supabase) return;

    setSubmitting(true);
    try {
      if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (authError) throw authError;
        router.push("/inicio");
        router.refresh();
      } else if (mode === "register") {
        const { error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (authError) throw authError;
        setSuccess(
          "Cadastro realizado! Verifique seu e-mail para confirmar a conta e acessar o Veritas."
        );
      } else {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(
          email,
          {
            redirectTo: `${window.location.origin}/auth/callback?next=/configuracoes`,
          }
        );
        if (authError) throw authError;
        setSuccess(
          "Se o endereço estiver cadastrado, enviamos as instruções de recuperação de senha."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível completar a autenticação."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="veritas-surface rounded-2xl p-6 sm:p-8">
        <div className="text-center">
          <p
            className="font-ceremonial text-xs tracking-[0.22em] uppercase"
            style={{ color: "var(--color-liturgical)" }}
          >
            VERITAS
          </p>
          <h1 className="font-editorial mt-2 text-3xl font-semibold">
            {mode === "login"
              ? "Entrar na sua conta"
              : mode === "register"
                ? "Criar conta pessoal"
                : "Recuperar acesso"}
          </h1>
          <p
            className="mt-1.5 text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            {mode === "login"
              ? "Sincronize favoritos, planos de catecismo e trilhas de estudo."
              : mode === "register"
                ? "Solicitamos apenas o essencial. Respostas do exame de consciência nunca são gravadas."
                : "Informe seu e-mail cadastrado para receber o link de redefinição."}
          </p>
        </div>

        {!configured && (
          <div
            className="mt-5 rounded-xl border p-3.5 text-xs leading-relaxed"
            style={{
              borderColor: "var(--color-liturgical-border)",
              backgroundColor: "var(--color-liturgical-soft)",
            }}
          >
            <p className="font-semibold">Ambiente local sem credenciais Supabase</p>
            <p className="mt-1" style={{ color: "var(--color-text-muted)" }}>
              O fluxo real de Supabase Auth está implementado, mas aguarda{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> e{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> no <code>.env.local</code>.
              Você pode usar o Veritas localmente sem login enquanto não conecta seu projeto Supabase.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {mode === "register" && (
            <div>
              <label htmlFor="displayName" className="block text-xs font-medium">
                Nome de exibição
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border px-3 py-2" style={{ borderColor: "var(--color-border)" }}>
                <User className="h-4 w-4 opacity-50" />
                <input
                  id="displayName"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Como prefere ser chamado"
                  className="w-full bg-transparent text-sm outline-none"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-xs font-medium">
              E-mail
            </label>
            <div className="mt-1 flex items-center gap-2 rounded-lg border px-3 py-2" style={{ borderColor: "var(--color-border)" }}>
              <Mail className="h-4 w-4 opacity-50" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
                className="w-full bg-transparent text-sm outline-none"
                required
              />
            </div>
          </div>

          {mode !== "recovery" && (
            <div>
              <label htmlFor="password" className="block text-xs font-medium">
                Senha
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border px-3 py-2" style={{ borderColor: "var(--color-border)" }}>
                <Lock className="h-4 w-4 opacity-50" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  className="w-full bg-transparent text-sm outline-none"
                  required
                />
              </div>
            </div>
          )}

          {mode === "register" && (
            <div>
              <label htmlFor="confirmPassword" className="block text-xs font-medium">
                Confirmar senha
              </label>
              <div className="mt-1 flex items-center gap-2 rounded-lg border px-3 py-2" style={{ borderColor: "var(--color-border)" }}>
                <Lock className="h-4 w-4 opacity-50" />
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repita sua senha"
                  className="w-full bg-transparent text-sm outline-none"
                  required
                />
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-700/40 bg-red-900/10 p-3 text-xs"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700 dark:text-red-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div
              role="status"
              className="flex items-start gap-2 rounded-lg border border-emerald-700/40 bg-emerald-900/10 p-3 text-xs"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="veritas-btn-primary w-full rounded-lg py-2.5 text-sm font-medium disabled:opacity-60"
          >
            {submitting
              ? "Processando..."
              : mode === "login"
                ? "Entrar"
                : mode === "register"
                  ? "Criar conta"
                  : "Enviar link de recuperação"}
          </button>
        </form>

        <div
          className="mt-6 space-y-2 border-t pt-4 text-center text-xs"
          style={{
            borderColor: "var(--color-border)",
            color: "var(--color-text-muted)",
          }}
        >
          {mode === "login" && (
            <>
              <p>
                Não possui conta?{" "}
                <Link
                  href="/auth/cadastro"
                  className="font-medium underline"
                  style={{ color: "var(--color-liturgical)" }}
                >
                  Criar conta
                </Link>
              </p>
              <p>
                <Link href="/auth/recuperar-senha" className="underline">
                  Esqueci minha senha
                </Link>
              </p>
            </>
          )}
          {mode === "register" && (
            <p>
              Já possui conta?{" "}
              <Link
                href="/auth/login"
                className="font-medium underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                Entrar
              </Link>
            </p>
          )}
          {mode === "recovery" && (
            <p>
              Lembrou sua senha?{" "}
              <Link
                href="/auth/login"
                className="font-medium underline"
                style={{ color: "var(--color-liturgical)" }}
              >
                Voltar ao login
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
