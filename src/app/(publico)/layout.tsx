import { cookies } from "next/headers";
import { resolveLiturgicalDay } from "@/services/liturgical-calendar";
import "./public-site.css";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const theme = (await cookies()).get("veritas_public_theme")?.value === "light" ? "light" : "dark";
  const { colorKey } = resolveLiturgicalDay();
  return (
    <div
      id="veritas-public"
      data-public-theme={theme}
      data-liturgical-adapt="true"
      data-liturgical-color={colorKey}
      className="public-site"
      suppressHydrationWarning
    >
      {children}
    </div>
  );
}
