import { LandingFooter } from "./landing-footer";
import { PublicBrand } from "./public-brand";
import { PublicThemeToggle } from "./theme-toggle";

export function PublicDocument({ children, article = false }: { children: React.ReactNode; article?: boolean }) {
  return (
    <>
      <a className="public-skip" href="#principal">Pular para o conteúdo</a>
      <header className="public-simple-header public-container">
        <PublicBrand />
        <PublicThemeToggle />
      </header>
      <main className={article ? "public-container public-info" : "public-container"} id="principal" tabIndex={-1}>{children}</main>
      <LandingFooter />
    </>
  );
}
