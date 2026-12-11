"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function PublicThemeToggle() {
  const [theme, setTheme] = useState("dark");

  useEffect(() => {
    const current = document.getElementById("veritas-public")?.dataset.publicTheme;
    setTheme(current === "light" ? "light" : "dark");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    const site = document.getElementById("veritas-public");
    if (site) site.dataset.publicTheme = next;
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `veritas_public_theme=${next}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
    setTheme(next);
  }

  return (
    <button type="button" className="public-theme" aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"} onClick={toggle}>
      {theme === "dark" ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
    </button>
  );
}
