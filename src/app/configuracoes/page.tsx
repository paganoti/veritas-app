import React from "react";
import { SettingsClient } from "@/features/settings/settings-client";

export const metadata = {
  title: "Configurações",
  description:
    "Conta e perfil, galeria de avatares católicos, aparência e cores litúrgicas, privacidade LGPD e créditos do Veritas.",
};

export default function ConfiguracoesPage() {
  return <SettingsClient />;
}
