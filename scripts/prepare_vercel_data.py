#!/usr/bin/env python3
"""
Prepara uma cópia leve e sanitizada dos datasets JSON/JSONL de ../veritas-research/
dentro de veritas-app/veritas-research/ para deploy autossuficiente na Vercel.

Garantias de segurança e direitos autorais:
  - Copia APENAS os arquivos JSON/JSONL necessários ao app (nunca PDFs, RARs, caches ou logs).
  - Remove campos com caminhos locais do PC (relative_path, absolute_path, full_path)
    e força can_publish_full_text = False em library/catalog.jsonl.
"""

from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path

APP_ROOT = Path(__file__).resolve().parent.parent
SRC_ROOT = APP_ROOT.parent / "veritas-research"
DST_ROOT = APP_ROOT / "veritas-research"

REQUIRED_FILES = [
    "daily-formation/curiosities.jsonl",
    "daily-formation/studies.jsonl",
    "daily-formation/prayers.jsonl",
    "daily-formation/annual-plan.json",
    "prayers/catalog.jsonl",
    "prayers/devotions.jsonl",
    "prayers/novenas.jsonl",
    "prayers/rosary-mysteries.json",
    "knowledge/taxonomy.json",
    "knowledge/doctrine.jsonl",
    "knowledge/church-history.jsonl",
    "knowledge/spirituality.jsonl",
    "knowledge/apologetics.jsonl",
    "knowledge/apologetics-qa.jsonl",
    "catechisms/catalog.json",
    "catechisms/chapters.jsonl",
    "catechisms/comparisons.jsonl",
    "catechisms/summaries.jsonl",
    "saints/biographies.jsonl",
    "library/catalog.jsonl",
    "study-paths/paths.jsonl",
    "examination/foundations.jsonl",
    "examination/sources.jsonl",
    "liturgy/celebrations.jsonl",
    "sources/references.jsonl",
    "sources/external-sources.jsonl",
]

STRIP_KEYS = {"relative_path", "absolute_path", "full_path", "local_path", "source_path"}


def sanitize_jsonl(src: Path, dst: Path, force_no_full_text: bool = False) -> int:
    dst.parent.mkdir(parents=True, exist_ok=True)
    count = 0
    with src.open("r", encoding="utf-8") as fin, dst.open("w", encoding="utf-8") as fout:
        for line in fin:
            trimmed = line.strip()
            if not trimmed:
                continue
            obj = json.loads(trimmed)
            if isinstance(obj, dict):
                for key in STRIP_KEYS:
                    obj.pop(key, None)
                if force_no_full_text:
                    obj["can_publish_full_text"] = False
            fout.write(json.dumps(obj, ensure_ascii=False) + "\n")
            count += 1
    return count


def main() -> int:
    if not SRC_ROOT.exists():
        print(f"ERRO: Pasta de origem não encontrada: {SRC_ROOT}")
        return 1

    if DST_ROOT.exists():
        shutil.rmtree(DST_ROOT)
    DST_ROOT.mkdir(parents=True, exist_ok=True)

    copied = 0
    total_bytes = 0

    for rel in REQUIRED_FILES:
        src = SRC_ROOT / rel
        dst = DST_ROOT / rel
        if not src.exists():
            print(f"AVISO: Arquivo esperado não encontrado: {rel}")
            continue
        dst.parent.mkdir(parents=True, exist_ok=True)
        if rel == "library/catalog.jsonl":
            sanitize_jsonl(src, dst, force_no_full_text=True)
        elif rel.endswith(".jsonl"):
            sanitize_jsonl(src, dst, force_no_full_text=False)
        else:
            shutil.copy2(src, dst)
        copied += 1
        total_bytes += dst.stat().st_size

    plans_src = SRC_ROOT / "catechisms" / "annual-plans"
    plans_dst = DST_ROOT / "catechisms" / "annual-plans"
    if plans_src.exists():
        plans_dst.mkdir(parents=True, exist_ok=True)
        for plan_file in sorted(plans_src.glob("*.json")):
            target = plans_dst / plan_file.name
            shutil.copy2(plan_file, target)
            copied += 1
            total_bytes += target.stat().st_size

    if copied == 0:
        print("ERRO: Nenhum arquivo encontrado em veritas-research/ de origem.")
        return 1

    print(
        f"SUCESSO: {copied} arquivos JSON/JSONL sanitizados copiados para {DST_ROOT.name}/ "
        f"({total_bytes / (1024 * 1024):.2f} MB total)."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
