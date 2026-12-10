#!/usr/bin/env python3
"""
Validador do Banco Estruturado de Perguntas do Exame de Consciência (Veritas).

Verifica:
  - Total de perguntas cadastradas e cobertura por modalidade contra as metas da Seção 8.
  - Distribuição por categoria e documento de origem.
  - Ausência de IDs ou enunciados duplicados.
  - Contiguidade das seções dentro de cada modalidade.
  - Adequação de faixa etária no Exame para Jovens.
  - Rastreabilidade de todos os sourceDocId contra veritas-research/library/catalog.jsonl.
"""

from __future__ import annotations

import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BANK_FILES = [
    ROOT / "src" / "features" / "examination" / "examination-bank-mandamentos.ts",
    ROOT / "src" / "features" / "examination" / "examination-bank-virtudes.ts",
]
CATALOG_PATH = ROOT / "veritas-research" / "library" / "catalog.jsonl"

TARGETS = {
    "rapido": (10, 15),
    "jovens": (25, 35),
    "completo": (50, 60),
    "mandamentos": (60, 80),
    "adultos-aprofundado": (80, 100),
    "bem-aventurancas": (20, 30),
}

FORBIDDEN_YOUTH_TERMS = ["pornografia", "adultério", "masturbação", "estupro", "fornicação", "sodomia"]


def parse_bank_objects(text: str) -> list[dict]:
    blocks = re.split(r'\n  \{\n    id: "', text)
    items = []
    for raw in blocks[1:]:
        chunk = 'id: "' + raw
        def grab(field: str) -> str:
            m = re.search(rf'{field}:\s*"([^"]*)"', chunk)
            return m.group(1) if m else ""

        m_mod = re.search(r"modalities:\s*\[([^\]]+)\]", chunk)
        modalities = re.findall(r'"([^"]+)"', m_mod.group(1)) if m_mod else []

        items.append({
            "id": grab("id"),
            "title": grab("title"),
            "prompt": grab("prompt"),
            "category": grab("category"),
            "sectionId": grab("sectionId"),
            "sourceDocId": grab("sourceDocId"),
            "sourceDocumentTitle": grab("sourceDocumentTitle"),
            "sourcePages": grab("sourcePages"),
            "reviewStatus": grab("reviewStatus") or "verificado",
            "modalities": modalities,
        })
    return items


def main() -> int:
    all_items: list[dict] = []
    for path in BANK_FILES:
        all_items.extend(parse_bank_objects(path.read_text(encoding="utf-8")))

    catalog_docs = set()
    if CATALOG_PATH.exists():
        for line in CATALOG_PATH.read_text(encoding="utf-8").splitlines():
            if line.strip():
                catalog_docs.add(json.loads(line)["doc_id"])

    errors: list[str] = []
    ids = [i["id"] for i in all_items]
    prompts = [i["prompt"].strip().lower() for i in all_items]

    if len(ids) != len(set(ids)):
        errors.append("IDs duplicados encontrados no banco de perguntas.")
    if len(prompts) != len(set(prompts)):
        errors.append("Enunciados duplicados encontrados no banco de perguntas.")

    modality_counts = Counter()
    category_counts = Counter()
    doc_counts = Counter()
    review_flagged = []

    by_modality: dict[str, list[dict]] = defaultdict(list)
    for item in all_items:
        category_counts[item["category"]] += 1
        doc_counts[item["sourceDocId"]] += 1
        if item["reviewStatus"] != "verificado":
            review_flagged.append(item["id"])
        if catalog_docs and item["sourceDocId"] not in catalog_docs:
            errors.append(f"Documento {item['sourceDocId']} ({item['id']}) ausente em catalog.jsonl")
        for mod in item["modalities"]:
            modality_counts[mod] += 1
            by_modality[mod].append(item)

    for mod, (lo, hi) in TARGETS.items():
        cnt = modality_counts[mod]
        if not (lo <= cnt <= hi):
            errors.append(f"Modalidade '{mod}' fora da meta ({lo}-{hi}): {cnt}")

    # Contiguidade de seções e faixa etária para jovens
    for mod, items in by_modality.items():
        seen_closed = set()
        active = None
        for it in items:
            if it["sectionId"] != active:
                if it["sectionId"] in seen_closed:
                    errors.append(f"Seção não contígua '{it['sectionId']}' em '{mod}'")
                if active:
                    seen_closed.add(active)
                active = it["sectionId"]
            if mod == "jovens":
                low = it["prompt"].lower()
                for term in FORBIDDEN_YOUTH_TERMS:
                    if term in low:
                        errors.append(f"Termo inadequado '{term}' na pergunta jovem {it['id']}")

    report = {
        "total_unique_questions": len(all_items),
        "modality_counts": dict(modality_counts),
        "category_counts": dict(category_counts),
        "source_doc_counts": dict(doc_counts),
        "editorial_review_recommended": review_flagged,
        "errors": errors,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
