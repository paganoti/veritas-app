import Link from "next/link";
import { Menu } from "lucide-react";
import { PublicBrand } from "./public-brand";
import { PublicThemeToggle } from "./theme-toggle";

const links = [
  { href: "#recursos", label: "Recursos" },
  { href: "#conteudos", label: "Conteúdos" },
  { href: "#sobre", label: "Sobre" },
];

export function LandingHeader() {
  return (
    <header className="public-header public-container">
      <PublicBrand />
      <nav className="public-nav" aria-label="Seções do Veritas">
        {links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
      </nav>
      <div className="public-actions">
        <PublicThemeToggle />
        <Link className="public-button public-login" href="/auth/login" prefetch={false}>Entrar</Link>
        <Link className="public-button public-button-primary public-register" href="/auth/cadastro" prefetch={false}>Criar conta</Link>
        <details className="public-mobile-menu">
          <summary aria-label="Menu"><Menu size={22} aria-hidden="true" /></summary>
          <nav aria-label="Menu móvel">
            {links.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
            <Link className="public-mobile-register" href="/auth/cadastro" prefetch={false}>Criar conta</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
