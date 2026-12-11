import { ArrowRight, BookOpen, Check, Cross, Layers } from "lucide-react";
import Link from "next/link";
import { LandingHeader } from "./landing-header";
import { LandingFooter } from "./landing-footer";

const pillars = [
  { icon: BookOpen, title: "Curiosidade", text: "Descubra fatos, tradições e a riqueza da história da Igreja." },
  { icon: Layers, title: "Estudo e Meditação", text: "Aprofunde-se na doutrina, na Escritura e nos ensinamentos da Igreja." },
  { icon: Cross, title: "Oração", text: "Encontre orações e devoções para sua vida espiritual." },
];

const benefits = [
  "Conteúdos organizados",
  "Experiência simples e intuitiva",
  "Tema claro, escuro e cores litúrgicas",
  "Acesso em computador e celular",
];

const features = [
  "Formação diária", "Exame de consciência guiado", "Santo Rosário interativo e meditado",
  "Liturgia diária", "Central de catecismos", "Biblioteca católica", "Santos da Igreja",
  "Árvore do conhecimento", "Apologética", "Personalização de perfil",
];

export function LandingPage() {
  return (
    <>
      <a className="public-skip" href="#principal">Pular para o conteúdo</a>
      <LandingHeader />
      <main id="principal" className="public-container" tabIndex={-1}>
        <section className="public-hero" aria-labelledby="landing-title">
          <div className="public-hero-copy">
            <p className="public-eyebrow public-hero-eyebrow">Formação católica digital</p>
            <h1 id="landing-title">Formação católica diária<br className="public-hero-break" /> ao alcance <em>de todos.</em></h1>
            <p className="public-hero-description">Estude, reze, medite e aprofunde sua fé com uma plataforma completa, inspirada na tradição da Igreja Católica.</p>
            <div className="public-hero-actions">
              <Link href="/auth/cadastro" prefetch={false} className="public-button public-button-primary">Criar conta gratuita <ArrowRight size={19} aria-hidden="true" /></Link>
              <a href="#recursos" className="public-button">Conhecer os recursos</a>
            </div>
          </div>
          <div className="public-hero-art">
            {/* Variantes WebP com o mesmo enquadramento. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/landing/nossa-senhora-768.webp"
              srcSet="/images/landing/nossa-senhora-480.webp 480w, /images/landing/nossa-senhora-768.webp 768w, /images/landing/nossa-senhora-1024.webp 1024w"
              sizes="(max-width: 639px) 100vw, (max-width: 959px) 440px, 52vw"
              width={768} height={768}
              alt="Nossa Senhora de cabeça inclinada, com véu dourado e manto azul"
              fetchPriority="high"
              decoding="async"
            />
          </div>
        </section>

        <section id="conteudos" className="public-pillars" aria-labelledby="pillars-title">
          <h2 id="pillars-title" className="public-eyebrow">Os três pilares do Veritas</h2>
          <div className="public-pillar-list">
            {pillars.map(({ icon: Icon, title, text }) => (
              <div key={title} className="public-pillar">
                <Icon size={43} strokeWidth={1.5} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="public-lower">
          {/* Textura da apresentação, compartilhada pelos dois blocos finais. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="public-architecture" src="/images/landing/arquitetura.webp" alt="" aria-hidden="true" width={1000} height={360} loading="lazy" decoding="async" />
          <section id="recursos" className="public-overview" aria-labelledby="overview-title">
            <div>
              <h2 id="overview-title">Tudo em um só lugar.</h2>
              <p>Exame de consciência, Santo Rosário, liturgia diária, catecismos, biblioteca e muito mais.</p>
              <details className="public-feature-list">
                <summary>Todos os recursos</summary>
                <ul>{features.map((feature) => <li key={feature}>{feature}</li>)}</ul>
              </details>
            </div>
            <ul className="public-benefits">
              {benefits.map((benefit) => <li key={benefit}><Check size={20} aria-hidden="true" />{benefit}</li>)}
            </ul>
          </section>

          <section id="sobre" className="public-cta" aria-label="Sobre o Veritas">
            <Link className="public-button public-button-primary" href="/auth/cadastro" prefetch={false}>Começar agora <ArrowRight size={19} aria-hidden="true" /></Link>
            <Link className="public-about-link" href="/creditos#about-veritas" prefetch={false}>Sobre o projeto</Link>
          </section>
        </div>
      </main>
      <LandingFooter />
    </>
  );
}
