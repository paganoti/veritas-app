import { cookies } from "next/headers";
import "./public-site.css";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get("veritas_public_theme")?.value === "light" ? "light" : "dark";
  return <div id="veritas-public" data-public-theme={theme} className="public-site" suppressHydrationWarning>{children}</div>;
}