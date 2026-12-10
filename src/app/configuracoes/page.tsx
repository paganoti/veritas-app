import React from "react";
import { getExternalSources } from "@/repositories/research-repository";
import { SettingsClient } from "@/features/settings/settings-client";

export const metadata = {
  title: "Configurações",
  description:
    "Conta e perfil, galeria de avatares católicos, aparência e cores litúrgicas, privacidade LGPD e fontes verificadas do Veritas.",
};

export default function ConfiguracoesPage() {
  const externalSources = getExternalSources();

  return <SettingsClient externalSources={externalSources} />;
}
