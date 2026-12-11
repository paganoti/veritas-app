"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { useVeritas } from "@/components/providers/veritas-provider";

export function ExportPersonalDataButton() {
  const { exportPersonalDataJson, hydrated } = useVeritas();
  const [exported, setExported] = useState(false);

  function downloadData() {
    const file = new Blob([exportPersonalDataJson()], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "veritas-dados-pessoais.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setExported(true);
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={downloadData}
        disabled={!hydrated}
        className="veritas-btn-secondary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        Exportar meus dados (JSON)
      </button>
      {exported && (
        <p role="status" className="text-xs text-[var(--color-text-muted)]">
          Arquivo veritas-dados-pessoais.json exportado com sucesso.
        </p>
      )}
    </div>
  );
}
