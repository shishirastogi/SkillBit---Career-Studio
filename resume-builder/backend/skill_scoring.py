"""Deterministic Skill Gap Extraction, Matching, and Scoring Engine.

This module is the sole authority for:
- Extracting canonical skills from Job Descriptions (JD) and Resumes.
- Classifying JD skill importance (mandatory, preferred, optional).
- Matching resume skills against JD requirements (exact, related, missing).
- Computing the reproducible Skill Gap Score using a fixed weighted formula.

It intentionally has zero dependency on any LLM, randomness, or network call.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

TAXONOMY_VERSION = "1.1.0"
SCORING_CONFIG_VERSION = "1.0.0"

DEFAULT_TAXONOMY_PATH = Path(__file__).resolve().parent / "skills_taxonomy.json"

# Related-skill adjacency groups.
# Knowing one technology in a group counts as RELATED (0.5 credit), never EXACT (1.0).
# For example: MySQL is related to PostgreSQL, not an exact match for PostgreSQL.
RELATED_SKILL_GROUPS: list[set[str]] = [
    {"postgresql", "mysql", "sqlite", "sql"},
    {"fastapi", "django", "flask"},
    {"express.js", "node.js", "fastapi", "django", "flask", "spring boot"},
    {"react", "next.js", "vue.js", "angular"},
    {"javascript", "typescript"},
    {"aws", "azure", "google cloud"},
    {"ci/cd", "github actions", "jenkins"},
    {"docker", "kubernetes"},
    {"pytorch", "tensorflow", "scikit-learn"},
    {"power bi", "tableau"},
    {"pytest", "unit testing"},
    {"html", "css", "tailwind css"},
    {"mongodb", "elasticsearch"},
    {"machine learning", "deep learning", "nlp"},
    {"sql", "sqlalchemy", "prisma"},
]

# Precompiled phrase patterns for deterministic JD importance detection.
MANDATORY_MARKERS = (
    "required",
    "must have",
    "must-have",
    "mandatory",
    "essential",
    "requirements",
    "qualifications",
    "minimum qualifications",
    "core skills",
    "core responsibilities",
    "what you bring",
    "you have",
    "key skills",
)
PREFERRED_MARKERS = (
    "preferred",
    "important",
    "strongly preferred",
    "good to have",
    "good-to-have",
    "desired",
    "ideal",
    "advantages",
    "plus",
)
OPTIONAL_MARKERS = (
    "optional",
    "nice to have",
    "nice-to-have",
    "bonus",
    "extra credit",
    "brownie points",
    "familiarity with",
    "exposure to",
)


@dataclass(frozen=True)
class ScoringConfig:
    """Immutable, versioned scoring rules for reproducible Skill Gap Scores."""

    version: str = SCORING_CONFIG_VERSION
    taxonomy_version: str = TAXONOMY_VERSION
    exact_match_value: float = 1.0
    related_match_value: float = 0.5
    missing_match_value: float = 0.0
    mandatory_weight: float = 2.0
    preferred_weight: float = 1.0
    optional_weight: float = 0.5

    def weight_for_importance(self, importance: str) -> float:
        level = (importance or "").strip().lower()
        if level == "mandatory":
            return self.mandatory_weight
        if level == "optional":
            return self.optional_weight
        return self.preferred_weight

    def to_dict(self) -> dict[str, Any]:
        return {
            "version": self.version,
            "taxonomy_version": self.taxonomy_version,
            "exact_match_value": self.exact_match_value,
            "related_match_value": self.related_match_value,
            "missing_match_value": self.missing_match_value,
            "mandatory_weight": self.mandatory_weight,
            "preferred_weight": self.preferred_weight,
            "optional_weight": self.optional_weight,
        }


DEFAULT_SCORING_CONFIG = ScoringConfig()


@dataclass(frozen=True)
class TaxonomyEntry:
    name: str
    normalized_name: str
    category: str
    aliases: tuple[str, ...]
    patterns: tuple[re.Pattern[str], ...]


@dataclass
class SkillGapScoringResult:
    score: int
    raw_score: float
    total_weight: float
    earned_weight: float
    jd_skills: list[dict[str, Any]] = field(default_factory=list)
    resume_skills: list[dict[str, Any]] = field(default_factory=list)
    matched_skills: list[dict[str, Any]] = field(default_factory=list)
    related_skills: list[dict[str, Any]] = field(default_factory=list)
    missing_skills: list[dict[str, Any]] = field(default_factory=list)
    scoring_config: dict[str, Any] = field(default_factory=dict)
    taxonomy_version: str = TAXONOMY_VERSION

    def to_dict(self) -> dict[str, Any]:
        return {
            "score": self.score,
            "raw_score": round(self.raw_score, 4),
            "total_weight": round(self.total_weight, 4),
            "earned_weight": round(self.earned_weight, 4),
            "jd_skills": self.jd_skills,
            "resume_skills": self.resume_skills,
            "matched_skills": self.matched_skills,
            "related_skills": self.related_skills,
            "missing_skills": self.missing_skills,
            "scoring_config": self.scoring_config,
            "taxonomy_version": self.taxonomy_version,
        }


def _compile_term_pattern(term: str) -> re.Pattern[str]:
    """Build a boundary-safe regex that works for symbols like C++, Node.js, CI/CD."""
    escaped = re.escape(term.strip().lower())
    # Treat alphanumeric/underscore characters as word chars so 'go' doesn't match 'good'
    # and 'py' doesn't match 'copy', while 'c++' and 'node.js' still match cleanly.
    prefix = r"(?<![a-z0-9_.])"
    suffix = r"(?![a-z0-9_])"
    return re.compile(f"{prefix}{escaped}{suffix}", flags=re.IGNORECASE)


def _normalize_whitespace(text: str) -> str:
    text = (text or "").replace("\r", "\n").replace("\t", " ")
    text = text.replace("•", "\n").replace("·", "\n")
    lines = [" ".join(line.split()) for line in text.split("\n")]
    return "\n".join(line for line in lines if line)


def normalize_skill_name(name: str, taxonomy_index: dict[str, TaxonomyEntry] | None = None) -> str:
    """Normalize a skill or alias to its canonical lowercase name."""
    cleaned = " ".join((name or "").strip().lower().split())
    if not cleaned:
        return ""
    if taxonomy_index and cleaned in taxonomy_index:
        return taxonomy_index[cleaned].normalized_name
    return cleaned


def load_taxonomy(path: Path = DEFAULT_TAXONOMY_PATH) -> tuple[list[TaxonomyEntry], dict[str, TaxonomyEntry]]:
    """Load skills taxonomy from JSON and build lookup index."""
    with open(path, "r", encoding="utf-8") as f:
        raw_items = json.load(f)

    entries: list[TaxonomyEntry] = []
    index: dict[str, TaxonomyEntry] = {}

    for item in raw_items:
        name = str(item.get("name") or "").strip()
        if not name:
            continue
        norm = name.lower()
        category = str(item.get("category") or "General").strip()
        raw_aliases = [str(a).strip() for a in (item.get("aliases") or []) if str(a).strip()]
        # Deduplicate terms preserving canonical name first
        seen_terms: set[str] = {norm}
        unique_aliases: list[str] = []
        for alias in raw_aliases:
            a_norm = alias.lower()
            if a_norm not in seen_terms:
                seen_terms.add(a_norm)
                unique_aliases.append(alias)

        all_terms = [name] + unique_aliases
        # Match longer phrases first to avoid partial shadowing
        all_terms.sort(key=len, reverse=True)
        patterns = tuple(_compile_term_pattern(term) for term in all_terms)

        entry = TaxonomyEntry(
            name=name,
            normalized_name=norm,
            category=category,
            aliases=tuple(unique_aliases),
            patterns=patterns,
        )
        entries.append(entry)
        index[norm] = entry
        for alias in unique_aliases:
            index[alias.lower()] = entry

    return entries, index


DEFAULT_TAXONOMY_ENTRIES, DEFAULT_TAXONOMY_INDEX = load_taxonomy()


def _build_related_map(
    groups: list[set[str]] | None = None,
) -> dict[str, set[str]]:
    related_map: dict[str, set[str]] = {}
    for group in groups or RELATED_SKILL_GROUPS:
        normalized_group = {g.strip().lower() for g in group if g.strip()}
        for skill in normalized_group:
            neighbors = related_map.setdefault(skill, set())
            neighbors.update(normalized_group - {skill})
    return related_map


RELATED_SKILL_MAP: dict[str, set[str]] = _build_related_map()


def _extract_snippet(text: str, start: int, end: int, radius: int = 55) -> str:
    left = max(0, start - radius)
    right = min(len(text), end + radius)
    snippet = " ".join(text[left:right].split())
    if left > 0:
        snippet = "..." + snippet
    if right < len(text):
        snippet = snippet + "..."
    return snippet


def _classify_line_importance(line: str, current_section: str) -> tuple[str, str]:
    """Return (importance_for_line, updated_section_importance)."""
    lower = line.lower().strip()

    # Check if this line acts as a section header
    is_header_like = len(lower) <= 80 and (
        lower.endswith(":")
        or any(lower.startswith(m) for m in MANDATORY_MARKERS + PREFERRED_MARKERS + OPTIONAL_MARKERS)
    )

    if is_header_like:
        if any(marker in lower for marker in OPTIONAL_MARKERS):
            return "optional", "optional"
        if any(marker in lower for marker in PREFERRED_MARKERS):
            return "preferred", "preferred"
        if any(marker in lower for marker in MANDATORY_MARKERS):
            return "mandatory", "mandatory"

    # Inline cues on a non-header line
    if any(marker in lower for marker in OPTIONAL_MARKERS):
        return "optional", current_section
    if any(marker in lower for marker in PREFERRED_MARKERS):
        return "preferred", current_section
    if any(marker in lower for marker in MANDATORY_MARKERS):
        return "mandatory", current_section

    return current_section, current_section


_IMPORTANCE_RANK = {"optional": 1, "preferred": 2, "mandatory": 3}
_IMPORTANCE_TO_TIER = {
    "mandatory": "Required",
    "preferred": "Preferred",
    "optional": "Optional",
}


def extract_skills(
    raw_text: str,
    taxonomy_entries: list[TaxonomyEntry] | None = None,
    *,
    classify_importance: bool = False,
) -> list[dict[str, Any]]:
    """Deterministically extract canonical skills from text.

    Returns deduplicated entries ordered stably by category then name.
    When classify_importance=True, assigns mandatory/preferred/optional based
    on section headers and inline wording.
    """
    cleaned = _normalize_whitespace(raw_text)
    if not cleaned:
        return []

    entries = taxonomy_entries if taxonomy_entries is not None else DEFAULT_TAXONOMY_ENTRIES
    found: dict[str, dict[str, Any]] = {}
    current_section = "mandatory"

    for line in cleaned.split("\n"):
        if classify_importance:
            line_importance, current_section = _classify_line_importance(line, current_section)
        else:
            line_importance = "mandatory"

        for entry in entries:
            match_obj: re.Match[str] | None = None
            for pattern in entry.patterns:
                m = pattern.search(line)
                if m:
                    match_obj = m
                    break

            if match_obj is None:
                continue

            snippet = _extract_snippet(line, match_obj.start(), match_obj.end())
            existing = found.get(entry.normalized_name)
            if existing is None:
                found[entry.normalized_name] = {
                    "name": entry.name,
                    "normalized_name": entry.normalized_name,
                    "category": entry.category,
                    "importance": line_importance,
                    "tier": _IMPORTANCE_TO_TIER[line_importance],
                    "evidence": snippet,
                    "matched_term": match_obj.group(0),
                }
            else:
                # If a skill appears in multiple sections, keep the highest importance
                if classify_importance and _IMPORTANCE_RANK[line_importance] > _IMPORTANCE_RANK[existing["importance"]]:
                    existing["importance"] = line_importance
                    existing["tier"] = _IMPORTANCE_TO_TIER[line_importance]
                    existing["evidence"] = snippet

    result = list(found.values())
    # Stable deterministic sort: importance desc (when classifying), then category, then name
    result.sort(
        key=lambda item: (
            -_IMPORTANCE_RANK.get(item["importance"], 0) if classify_importance else 0,
            item["category"].lower(),
            item["name"].lower(),
        )
    )
    return result


def calculate_skill_gap(
    resume_text: str,
    jd_text: str,
    *,
    config: ScoringConfig = DEFAULT_SCORING_CONFIG,
    taxonomy_entries: list[TaxonomyEntry] | None = None,
    related_map: dict[str, set[str]] | None = None,
) -> SkillGapScoringResult:
    """Compare resume text against JD text and compute the deterministic Skill Gap Score.

    Formula:
        Skill Gap Score = (Sum(weight_i * match_value_i) / Sum(weight_i)) * 100
    """
    entries = taxonomy_entries if taxonomy_entries is not None else DEFAULT_TAXONOMY_ENTRIES
    rel_map = related_map if related_map is not None else RELATED_SKILL_MAP

    resume_skills = extract_skills(resume_text, entries, classify_importance=False)
    jd_skills = extract_skills(jd_text, entries, classify_importance=True)

    resume_by_norm = {s["normalized_name"]: s for s in resume_skills}

    matched_skills: list[dict[str, Any]] = []
    related_skills: list[dict[str, Any]] = []
    missing_skills: list[dict[str, Any]] = []

    total_weight = 0.0
    earned_weight = 0.0

    for jd_skill in jd_skills:
        norm = jd_skill["normalized_name"]
        importance = jd_skill["importance"]
        weight = config.weight_for_importance(importance)
        total_weight += weight

        base_entry = {
            "name": jd_skill["name"],
            "category": jd_skill["category"],
            "importance": importance,
            "tier": jd_skill["tier"],
            "is_required": importance == "mandatory",
            "weight": weight,
        }

        if norm in resume_by_norm:
            res_skill = resume_by_norm[norm]
            earned_weight += weight * config.exact_match_value
            matched_skills.append(
                {
                    **base_entry,
                    "match_status": "matched",
                    "match_value": config.exact_match_value,
                    "confidence": config.exact_match_value,
                    "evidence": res_skill["evidence"],
                }
            )
            continue

        # Check explicit related-skill adjacency (never treated as exact match)
        neighbors = rel_map.get(norm, set())
        related_candidates = sorted(n for n in neighbors if n in resume_by_norm)
        if related_candidates:
            rel_norm = related_candidates[0]
            rel_skill = resume_by_norm[rel_norm]
            earned_weight += weight * config.related_match_value
            related_skills.append(
                {
                    **base_entry,
                    "match_status": "related",
                    "match_value": config.related_match_value,
                    "confidence": config.related_match_value,
                    "related_to": rel_skill["name"],
                    "evidence": f"Related technology found in the submitted resume: {rel_skill['name']} ({rel_skill['evidence']})",
                }
            )
            continue

        # Not found in the submitted resume
        earned_weight += weight * config.missing_match_value
        missing_skills.append(
            {
                **base_entry,
                "match_status": "missing",
                "match_value": config.missing_match_value,
                "confidence": 0.0,
                "evidence": f"{jd_skill['name']} was not found in the submitted resume.",
            }
        )

    raw_score = (earned_weight / total_weight) * 100.0 if total_weight > 0 else 0.0
    score_int = int(round(max(0.0, min(100.0, raw_score))))

    return SkillGapScoringResult(
        score=score_int,
        raw_score=raw_score,
        total_weight=total_weight,
        earned_weight=earned_weight,
        jd_skills=[
            {
                "name": s["name"],
                "category": s["category"],
                "importance": s["importance"],
                "tier": s["tier"],
            }
            for s in jd_skills
        ],
        resume_skills=[
            {
                "name": s["name"],
                "category": s["category"],
                "evidence": s["evidence"],
            }
            for s in resume_skills
        ],
        matched_skills=matched_skills,
        related_skills=related_skills,
        missing_skills=missing_skills,
        scoring_config=config.to_dict(),
        taxonomy_version=config.taxonomy_version,
    )
