import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="public-footer public-container">
      <p><Link href="/" prefetch={false}>Veritas</Link> · Fé, conhecimento e tradição <span>© {new Date().getFullYear()}</span></p>
      <nav aria-label="Informações do Veritas">
        <Link href="/creditos#privacy-policy" prefetch={false}>Política de privacidade</Link>
        <Link href="/creditos#usage-rights" prefetch={false}>Termos de utilização</Link>
        <Link href="/referencias" prefetch={false}>Fontes e referências</Link>
        <Link href="/creditos#artwork-credits" prefetch={false}>Créditos das obras</Link>
      </nav>
    </footer>
  );
}
