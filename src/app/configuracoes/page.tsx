import React from "react";
import { SettingsClient } from "@/features/settings/settings-client";

export const metadata = {
  title: "Configurações",
  description:
    "Gerencie seu perfil, os avatares, a aparência, as cores litúrgicas e o histórico de leitura e formação.",
};

export default function ConfiguracoesPage() {
  return <SettingsClient />;
}
