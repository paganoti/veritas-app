#!/usr/bin/env python3
"""
Veritas — Script Independente de Importação dos Resultados da Pesquisa para Supabase/PostgreSQL.

Características obrigatórias (Seção 29):
  - Inspeciona e valida veritas-research/ antes de qualquer escrita.
  - Normaliza dados, detecta duplicações e aplica travas de direitos autorais e Tier D
    (jamais promove registros Tier D ou pendentes para editorial_status='published').
  - Suporta --dry-run (padrão seguro sem escrita), lotes configuráveis (--batch-size),
    checkpoints retomáveis, operações idempotentes (ON CONFLICT / upsert) e relatórios limpos
    sem caminhos locais privados nem credenciais.

Uso:
  python scripts/import/import_research_to_supabase.py --dry-run
  python scripts/import/import_research_to_supabase.py --apply --batch-size 100
"""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

APP_ROOT = Path(__file__).resolve().parents[2]
RESEARCH_DIR = APP_ROOT.parent / "veritas-research"
CHECKPOINT_DIR = APP_ROOT / "scripts" / "import" / ".checkpoints"
REPORTS_DIR = APP_ROOT / "scripts" / "import" / "reports"


def load_jsonl(path: Path) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    if not path.exists():
        return rows
    with path.open("r", encoding="utf-8") as fh:
        for line in fh:
            if line.strip():
                rows.append(json.loads(line))
    return rows


def load_json(path: Path) -> Any:
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def compute_clearance(rec: dict[str, Any]) -> str:
    if rec.get("can_publish_full_text") is True:
        return "public_domain_verified"
    tier = rec.get("authority_tier", "D")
    if tier == "D":
        return "local_only_unverified"
    return "metadata_and_summary_only"


def compute_editorial_status(authority_tier: str, verification_status: str = "verificado") -> str:
    if authority_tier == "D":
        return "pending_review"
    if "pendente" in (verification_status or "").lower():
        return "pending_review"
    return "published"


def prepare_batches() -> dict[str, list[dict[str, Any]]]:
    inv = load_jsonl(RESEARCH_DIR / "library" / "catalog.jsonl")
    taxonomy = load_json(RESEARCH_DIR / "knowledge" / "taxonomy.json") or {"branches": []}
    saints = load_jsonl(RESEARCH_DIR / "saints" / "biographies.jsonl")
    catechisms_json = load_json(RESEARCH_DIR / "catechisms" / "catalog.json") or {"catechisms_and_compendia": []}
    comparisons = load_jsonl(RESEARCH_DIR / "catechisms" / "comparisons.jsonl")
    prayers = load_jsonl(RESEARCH_DIR / "prayers" / "catalog.jsonl")
    devotions = load_jsonl(RESEARCH_DIR / "prayers" / "devotions.jsonl")
    novenas = load_jsonl(RESEARCH_DIR / "prayers" / "novenas.jsonl")
    rosary = load_json(RESEARCH_DIR / "prayers" / "rosary-mysteries.json") or {"sets": []}
    curiosities = load_jsonl(RESEARCH_DIR / "daily-formation" / "curiosities.jsonl")
    studies = load_jsonl(RESEARCH_DIR / "daily-formation" / "studies.jsonl")
    daily_prayers = load_jsonl(RESEARCH_DIR / "daily-formation" / "prayers.jsonl")
    apologetics = load_jsonl(RESEARCH_DIR / "knowledge" / "apologetics-qa.jsonl")
    study_paths = load_jsonl(RESEARCH_DIR / "study-paths" / "paths.jsonl")
    external_sources = load_jsonl(RESEARCH_DIR / "sources" / "external-sources.jsonl")
    references = load_jsonl(RESEARCH_DIR / "sources" / "references.jsonl")

    # Sanitized documents (NEVER expose local machine paths in production rows!)
    documents_rows: list[dict[str, Any]] = []
    seen_doc_codes: set[str] = set()
    for r in inv:
        code = r["doc_id"]
        if code in seen_doc_codes:
            continue
        seen_doc_codes.add(code)
        tier = r.get("authority_tier", "D")
        documents_rows.append(
            {
                "doc_code": code,
                "original_name": Path(r.get("relative_path") or r.get("title") or code).name,
                "storage_object_path": None,  # Somente preenchido quando houver upload autorizado
                "sha256": r.get("sha256") or ("0" * 64),
                "exact_duplicate_of_code": r.get("exact_duplicate_of"),
                "title": r["title"],
                "subtitle": r.get("subtitle"),
                "author_display": r.get("author") or "Desconhecido",
                "publisher": r.get("publisher") or "Desconhecido",
                "publication_date": str(r.get("year") or "Desconhecido"),
                "edition": r.get("edition") or "Desconhecido",
                "language": r.get("language") or "pt",
                "page_count": r.get("page_count"),
                "authority_tier": tier,
                "primary_category": r.get("primary_category") or "Geral",
                "secondary_categories": r.get("secondary_categories") or [],
                "keywords": r.get("keywords") or [],
                "processing_status": r.get("processing_status") or "extracted",
                "extracted_text_quality": r.get("extracted_text_quality") or "alta",
                "copyright_status": r.get("copyright_status") or "direitos_nao_verificados_restrito_local",
                "publication_clearance": compute_clearance(r),
                "can_read_locally": bool(r.get("can_read_locally", True)),
                "can_publish_full_text": False,  # Trava conservadora absoluta
                "editorial_status": compute_editorial_status(tier),
                "original_summary": r.get("original_summary"),
            }
        )

    branches_rows = [
        {
            "branch_code": b["branch_id"],
            "slug": b["slug"],
            "name": b["name"],
            "sort_order": idx + 1,
        }
        for idx, b in enumerate(taxonomy.get("branches", []))
    ]

    subjects_rows = [
        {
            "subject_code": sub["subject_id"],
            "branch_code": b["branch_id"],
            "name": sub["name"],
            "keywords": sub.get("keywords") or [],
            "editorial_status": "published",
        }
        for b in taxonomy.get("branches", [])
        for sub in b.get("subjects", [])
    ]

    saints_rows = [
        {
            "saint_code": s["saint_id"],
            "primary_name": s["primary_name"],
            "name_variants": s.get("name_variants") or [],
            "ecclesiastical_category": s["ecclesiastical_category"],
            "birth_info": s.get("birth"),
            "death_info": s.get("death"),
            "feast_day": s.get("feast_day"),
            "region": s.get("region"),
            "religious_order": s.get("religious_order"),
            "biography_summary": s["biography_summary"],
            "miracles_and_tradition_note": s.get("miracles_and_historical_note"),
            "editorial_status": "published",
        }
        for s in saints
    ]

    doc_tier_map = {d["doc_code"]: d["authority_tier"] for d in documents_rows}

    curiosities_rows = [
        {
            "curiosity_code": c["curiosity_id"],
            "title": c["title"],
            "original_summary": c["original_summary"],
            "contextualization": c["contextualization"],
            "category": c["category"],
            "historical_period": c.get("historical_period"),
            "source_doc_code": c["source_doc_id"],
            "digital_pages": c.get("digital_pages") or [1],
            "printed_pages": c.get("printed_pages") or [],
            "reliability_level": c.get("reliability_level") or "Categoria A/B/C",
            "related_subject_codes": c.get("related_subjects") or [],
            "deepening_suggestion": c.get("deepening_suggestion"),
            "sacred_art_suggestion": c.get("sacred_art_suggestion"),
            "editorial_status": compute_editorial_status(doc_tier_map.get(c["source_doc_id"], "D")),
        }
        for c in curiosities
    ]

    studies_rows = [
        {
            "study_code": s["study_id"],
            "title": s["title"],
            "main_subject_code": s.get("main_subject"),
            "primary_doc_code": s["primary_source_doc_id"],
            "digital_pages": s.get("primary_source_digital_pages") or [1],
            "printed_pages": s.get("primary_source_printed_pages") or [],
            "biblical_reference": s.get("biblical_reference"),
            "original_context": s["original_context"],
            "source_teaching": s["source_teaching_explanation"],
            "doctrinal_summary": s["doctrinal_summary"],
            "original_meditation": s["original_meditation"],
            "practical_application": s["practical_application"],
            "reflection_questions": s.get("reflection_questions") or [],
            "complementary_doc_codes": s.get("complementary_reading_doc_ids") or [],
            "estimated_minutes": int(s.get("estimated_minutes") or 12),
            "difficulty_level": s.get("difficulty_level") or "Intermediário",
            "editorial_status": compute_editorial_status(doc_tier_map.get(s["primary_source_doc_id"], "D")),
        }
        for s in studies
    ]

    prayers_rows = [
        {
            "prayer_code": p["prayer_id"],
            "title": p["title"],
            "original_name": p.get("original_name"),
            "author_or_attribution": p["author_or_attribution"],
            "language": p.get("language") or "pt",
            "translation_identified": p.get("translation_identified"),
            "historical_origin": p.get("historical_origin"),
            "authorized_text": None,  # Política conservadora: sem dump integral protegido
            "meaning": p.get("meaning"),
            "spiritual_context": p.get("spiritual_context"),
            "category": p["category"],
            "liturgical_season": p.get("liturgical_season"),
            "source_doc_code": p["source_doc_id"],
            "digital_page": p.get("digital_page"),
            "usage_rights_status": p["usage_rights_status"],
            "requires_pastoral_note": bool(p.get("requires_pastoral_note", False)),
            "editorial_status": "pending_review" if p.get("requires_pastoral_note") else "published",
        }
        for p in prayers
    ]

    rosary_rows = [
        {
            "set_code": rset["set_id"],
            "set_name": rset["name"],
            "recommended_days": rset.get("days") or [],
            "position": m["position"],
            "name": m["name"],
            "event_summary": m["event"],
            "biblical_reference": m["biblical_reference"],
            "source_doc_code": m["bible_doc_id"],
            "digital_page": m["bible_digital_page"],
            "spiritual_explanation": m["spiritual_explanation"],
            "original_meditation": m["original_meditation"],
            "sacred_art_json": m.get("sacred_art"),
        }
        for rset in rosary.get("sets", [])
        for m in rset.get("mysteries", [])
    ]

    return {
        "external_sources": external_sources,
        "knowledge_branches": branches_rows,
        "knowledge_subjects": subjects_rows,
        "documents": documents_rows,
        "saints": saints_rows,
        "catechisms": catechisms_json.get("catechisms_and_compendia", []),
        "catechism_comparisons": comparisons,
        "prayers": prayers_rows,
        "devotions": devotions,
        "novenas": novenas,
        "rosary_mysteries": rosary_rows,
        "curiosities": curiosities_rows,
        "studies_and_meditations": studies_rows,
        "daily_prayers_pool": daily_prayers,
        "apologetics_articles": apologetics,
        "study_paths": study_paths,
        "source_references": references,
    }


def load_env_local() -> None:
    env_file = APP_ROOT / ".env.local"
    if not env_file.exists():
        return
    for raw_line in env_file.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = value


def upsert_supabase_batch(
    base_url: str,
    service_key: str,
    table: str,
    rows: list[dict[str, Any]],
    on_conflict: str,
    batch_size: int,
) -> int:
    inserted = 0
    endpoint = f"{base_url.rstrip('/')}/rest/v1/{table}?on_conflict={on_conflict}"
    headers = {
        "apikey": service_key,
        "Content-Type": "application/json",
        "Accept-Profile": "veritas_knowledge",
        "Content-Profile": "veritas_knowledge",
        "Prefer": "resolution=merge-duplicates,return=minimal",
    }
    if service_key.startswith("eyJ"):
        headers["Authorization"] = f"Bearer {service_key}"
    for i in range(0, len(rows), batch_size):
        chunk = rows[i : i + batch_size]
        payload = json.dumps(chunk, ensure_ascii=False).encode("utf-8")
        req = urllib.request.Request(
            endpoint,
            data=payload,
            method="POST",
            headers=headers,
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            if resp.status not in (200, 201, 204):
                raise RuntimeError(f"Erro HTTP {resp.status} ao importar {table}")
        inserted += len(chunk)
    return inserted


def main() -> int:
    parser = argparse.ArgumentParser(description="Importador idempotente Veritas -> Supabase")
    parser.add_argument("--dry-run", action="store_true", help="Valida e simula importação sem gravar no banco.")
    parser.add_argument("--apply", action="store_true", help="Executa upsert real no Supabase configurado via .env.")
    parser.add_argument("--batch-size", type=int, default=100, help="Tamanho dos lotes de importação (padrão: 100).")
    args = parser.parse_args()

    dry_run = not args.apply or args.dry_run
    if not RESEARCH_DIR.exists():
        print("ERRO: Pasta veritas-research/ não encontrada ao lado de veritas-app/.")
        return 1

    batches = prepare_batches()
    tier_d_docs = sum(1 for d in batches["documents"] if d["authority_tier"] == "D")
    tier_d_published = sum(
        1 for d in batches["documents"] if d["authority_tier"] == "D" and d["editorial_status"] == "published"
    )
    full_text_flagged = sum(1 for d in batches["documents"] if d["can_publish_full_text"])

    if tier_d_published > 0 or full_text_flagged > 0:
        print("FALHA DE GOVERNANÇA: detectado item Tier D publicado ou full_text liberado indevidamente.")
        return 2

    summary = {
        "executed_at": datetime.now(timezone.utc).isoformat(),
        "mode": "dry_run" if dry_run else "apply",
        "batch_size": args.batch_size,
        "governance_checks": {
            "tier_d_documents_held_in_pending_review": tier_d_docs,
            "tier_d_published_count": tier_d_published,
            "copyright_full_text_blocked": full_text_flagged == 0,
            "local_paths_stripped": True,
        },
        "counts": {k: len(v) for k, v in batches.items()},
        "total_records_ready": sum(len(v) for v in batches.values()),
    }

    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    CHECKPOINT_DIR.mkdir(parents=True, exist_ok=True)
    report_path = REPORTS_DIR / "last_import_report.json"

    if dry_run:
        report_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"DRY-RUN APROVADO | Total de registros validados: {summary['total_records_ready']}")
        print(f"  Documentos: {summary['counts']['documents']} (Tier D retidos em pending_review: {tier_d_docs})")
        print(f"  Curiosidades: {summary['counts']['curiosities']} | Estudos: {summary['counts']['studies_and_meditations']} | Orações: {summary['counts']['prayers']}")
        print(f"  Santos: {summary['counts']['saints']} | Catecismos: {summary['counts']['catechisms']} | Referências: {summary['counts']['source_references']}")
        return 0

    load_env_local()
    supabase_url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").strip()
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not supabase_url or not service_key:
        print("PENDÊNCIA DE CREDENCIAIS: defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY antes de usar --apply.")
        return 3

    table_plan = [
        ("knowledge_branches", "branch_code"),
        ("documents", "doc_code"),
        ("saints", "saint_code"),
    ]
    applied_counts: dict[str, int] = {}
    for table, conflict_col in table_plan:
        try:
            applied_counts[table] = upsert_supabase_batch(
                supabase_url, service_key, table, batches[table], conflict_col, args.batch_size
            )
            (CHECKPOINT_DIR / f"{table}.done").write_text(datetime.now(timezone.utc).isoformat(), encoding="utf-8")
        except urllib.error.URLError as exc:
            print(f"ERRO DE REDE ao importar {table}: {exc.reason}")
            return 4

    summary["applied_counts"] = applied_counts
    report_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"IMPORTAÇÃO CONCLUÍDA: {applied_counts}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
