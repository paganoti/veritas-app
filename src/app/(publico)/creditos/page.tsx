import type { Metadata } from "next";
import { ARTWORK_CREDITS, CATHOLIC_AVATARS } from "@/config/site";
import { ExportPersonalDataButton } from "./export-personal-data-button";
import { PublicDocument } from "@/components/landing/public-document";
import { VeritasProvider } from "@/components/providers/veritas-provider";
import { getCurrentUserContext } from "@/lib/supabase/server";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";

export const metadata: Metadata = {
  title: "Créditos",
  description: "Sobre o Veritas, créditos artísticos, privacidade e termos de utilização.",
};

export default async function CreditosPage() {
  const auth = await getCurrentUserContext();
  const liturgy = resolveLiturgicalDay(new Date(), process.env.APP_TIMEZONE || "America/Fortaleza");
  return (
    <PublicDocument article>
    <div className="space-y-8">
      <header className="border-b border-[var(--color-hairline)] pb-6">
        <h1 className="font-editorial text-3xl font-semibold leading-tight sm:text-4xl">
          Informações, créditos e direitos
        </h1>
      </header>

      <section aria-labelledby="about-veritas" className="max-w-3xl space-y-3">
        <h2 id="about-veritas" className="font-editorial text-2xl font-semibold">
          Sobre o Veritas
        </h2>
        <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
          O <strong>Veritas</strong> é uma plataforma católica de formação
          diária, aprofundamento doutrinário, história da Igreja, catecismos,
          biblioteca histórica e vida de oração. Todo conteúdo editorial é
          organizado por camadas claras de autoridade (Magistério e Catecismos
          oficiais, Padres e Doutores da Igreja, obras teológicas e
          históricas), distinguindo rigorosamente textos originais, resumos
          verificados e meditações originais.
        </p>
      </section>

      <section aria-labelledby="artwork-credits" className="space-y-4">
        <h2 id="artwork-credits" className="font-editorial text-2xl font-semibold">
          Créditos das obras artísticas
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ARTWORK_CREDITS.map((art) => (
            <li key={art.file} className="veritas-card space-y-1.5 p-4 text-sm">
              <p className="font-semibold">
                {art.sourceUrl ? (
                  <a href={art.sourceUrl} className="veritas-editorial-link">
                    {art.title}
                  </a>
                ) : art.title}
              </p>
              <p className="text-xs text-[var(--color-liturgical)]">{art.usage}</p>
              <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                {art.credit}
              </p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-[var(--color-text-muted)]">
          A representação de Nossa Senhora e a textura arquitetônica da página inicial foram geradas para o Veritas.
        </p>
        <p className="text-sm text-[var(--color-text-muted)]">
          Os {CATHOLIC_AVATARS.length} emblemas da Galeria de Avatares Católicos
          são composições iconográficas vetoriais originais criadas
          exclusivamente para o Projeto Veritas.
        </p>
      </section>

      <div className="grid gap-8 border-t border-[var(--color-hairline)] pt-6 lg:grid-cols-2">
        <section aria-labelledby="privacy-policy" className="space-y-3">
          <h2 id="privacy-policy" className="font-editorial text-xl font-semibold">
            Política de privacidade
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
            Em conformidade com a LGPD (Lei nº 13.709/2018), você tem pleno
            direito de consultar, exportar em formato JSON aberto e eliminar
            seu histórico pessoal a qualquer momento. Quando usado sem conta
            em nuvem, seus dados permanecem exclusivamente no seu dispositivo.
            Quando conectado ao Supabase, as tabelas pessoais são isoladas por
            Row Level Security (RLS) vinculado ao seu identificador de usuário.
          </p>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
            O Veritas coleta apenas o estritamente necessário para a sua
            experiência de estudo (preferências de interface, favoritos e,
            se autorizado, progresso de leitura). Não utilizamos rastreio
            publicitário nem venda de dados. As reflexões e marcações do{" "}
            <strong>Exame de Consciência (Confessio)</strong> existem
            somente na memória temporária da sessão e{" "}
            <strong>nunca são gravadas, enviadas ou exportadas</strong>.
          </p>
          <VeritasProvider initialLiturgicalColor={liturgy.colorKey} supabaseConfigured={auth.configured} initialAuthUser={auth.user} avatarCatalog={[]}>
            <ExportPersonalDataButton />
          </VeritasProvider>
        </section>

        <section aria-labelledby="usage-rights" className="space-y-3">
          <h2 id="usage-rights" className="font-editorial text-xl font-semibold">
            Termos de utilização e direitos autorais
          </h2>
          <p className="text-sm leading-relaxed text-[var(--color-text-muted)]">
            O Veritas adota uma trava conservadora de direitos autorais:
            nenhuma obra sem domínio público ou licença comprovada tem seu
            texto integral publicado na web pública. Textos litúrgicos
            oficiais (como Lecionário da CNBB e Liturgia das Horas) são
            referenciados com encaminhamento às fontes oficiais. A leitura
            local de documentos da biblioteca destina-se estritamente ao
            estudo pessoal privado.
          </p>
        </section>
      </div>
    </div>
    </PublicDocument>
  );
}
