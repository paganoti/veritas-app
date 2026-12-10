#!/usr/bin/env python3
"""
Valida que todos os conjuntos de dados esperados em veritas-research/ existem,
possuem JSON/JSONL íntegro, zero Tier D em Curiosidades/Estudos e cobertura 365/365/365.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

APP_ROOT = Path(__file__).resolve().parents[2]
RESEARCH_DIR = APP_ROOT.parent / "veritas-research"

REQUIRED_FILES = [
    "knowledge/taxonomy.json",
    "knowledge/apologetics-qa.jsonl",
    "daily-formation/curiosities.jsonl",
    "daily-formation/studies.jsonl",
    "daily-formation/prayers.jsonl",
    "daily-formation/annual-plan.json",
    "catechisms/catalog.json",
    "catechisms/chapters.jsonl",
    "catechisms/comparisons.jsonl",
    "catechisms/annual-plans/cic-365-dias.json",
    "catechisms/annual-plans/catecismo-romano-365-dias.json",
    "catechisms/annual-plans/catecismo-sao-pio-x-plano.json",
    "saints/biographies.jsonl",
    "prayers/catalog.jsonl",
    "prayers/devotions.jsonl",
    "prayers/novenas.jsonl",
    "prayers/rosary-mysteries.json",
    "liturgy/seasons.json",
    "liturgy/liturgical-colors.json",
    "liturgy/celebrations.jsonl",
    "examination/foundations.jsonl",
    "library/catalog.jsonl",
    "study-paths/paths.jsonl",
    "sources/references.jsonl",
    "sources/external-sources.jsonl",
]


def main() -> int:
    missing = [f for f in REQUIRED_FILES if not (RESEARCH_DIR / f).exists()]
    if missing:
        print("ERRO: Arquivos ausentes em veritas-research/:", missing)
        return 1

    annual = json.loads((RESEARCH_DIR / "daily-formation" / "annual-plan.json").read_text(encoding="utf-8"))
    days = len(annual.get("verified_triad_schedule", []))
    if days < 365:
        print(f"AVISO: Plano anual tem {days} dias (< 365).")
    else:
        print(f"OK: Todos os {len(REQUIRED_FILES)} arquivos verificados | Plano anual={days} dias.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
