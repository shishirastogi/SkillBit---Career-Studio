import io
import json
import os
import re
from datetime import timezone
from html import escape as html_escape
from html.parser import HTMLParser
from pathlib import Path
from typing import Any, Optional

import pymupdf
from docx import Document
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from auth import get_current_user, get_db
from models import Profile, Resume, User
from resume_ai import generate_structured_resume

router = APIRouter(prefix="/resumes", tags=["Resume Builder"])

VALID_TEMPLATE_IDS = {
    "software-it",
    "graphic-design",
    "management",
    "product-design",
    "engineering",
    "marketing",
    "finance",
    "data-analytics",
    "healthcare-edu",
    "entry-level",
}

DEFAULT_RESUME_SETTINGS: dict[str, Any] = {
    "fontFamily": "'Plus Jakarta Sans', sans-serif",
    "fontSize": 13,
    "lineHeight": 1.5,
    "marginX": 44,
    "marginY": 40,
    "paragraphSpacing": 8,
    "accentColor": "#181A1F",
    "paperSize": "Letter",
}

ALLOWED_CLASSES = {
    "res-header",
    "res-header-centered",
    "res-header-editorial",
    "res-header-exec",
    "res-header-minimal",
    "res-header-spec",
    "res-header-accent-top",
    "res-header-harvard",
    "res-header-split",
    "res-header-classic",
    "res-headline",
    "res-contact",
    "res-section",
    "res-h-rule",
    "res-h-editorial",
    "res-h-exec",
    "res-h-minimal",
    "res-h-band",
    "res-h-pip",
    "res-h-harvard",
    "res-h-data",
    "res-h-classic",
    "res-block",
    "res-row",
    "res-subrow",
    "res-muted",
    "resume-page-break",
}

TEMPLATE_SPECS: dict[str, dict[str, Any]] = {
    "software-it": {
        "header_cls": "res-header-centered",
        "heading_cls": "res-h-rule",
        "font_size": 12.5,
        "line_height": 1.4,
        "margin_x": 38,
        "margin_y": 34,
        "para_spacing": 6,
        "order": ["summary", "skills", "experience", "projects", "education", "certifications"],
    },
    "graphic-design": {
        "header_cls": "res-header-editorial",
        "heading_cls": "res-h-editorial",
        "font_size": 12.5,
        "line_height": 1.48,
        "margin_x": 44,
        "margin_y": 38,
        "para_spacing": 8,
        "order": ["summary", "projects", "experience", "skills", "education", "certifications"],
    },
    "management": {
        "header_cls": "res-header-exec",
        "heading_cls": "res-h-exec",
        "font_size": 12,
        "line_height": 1.46,
        "margin_x": 48,
        "margin_y": 42,
        "para_spacing": 8,
        "order": ["summary", "experience", "skills", "education", "certifications", "projects"],
    },
    "product-design": {
        "header_cls": "res-header-minimal",
        "heading_cls": "res-h-minimal",
        "font_size": 12.5,
        "line_height": 1.5,
        "margin_x": 46,
        "margin_y": 40,
        "para_spacing": 8,
        "order": ["summary", "projects", "experience", "skills", "education", "certifications"],
    },
    "engineering": {
        "header_cls": "res-header-spec",
        "heading_cls": "res-h-band",
        "font_size": 12,
        "line_height": 1.42,
        "margin_x": 38,
        "margin_y": 36,
        "para_spacing": 6,
        "order": ["summary", "skills", "experience", "projects", "education", "certifications"],
    },
    "marketing": {
        "header_cls": "res-header-accent-top",
        "heading_cls": "res-h-pip",
        "font_size": 12.5,
        "line_height": 1.46,
        "margin_x": 42,
        "margin_y": 38,
        "para_spacing": 7,
        "order": ["summary", "experience", "projects", "skills", "education", "certifications"],
    },
    "finance": {
        "header_cls": "res-header-harvard",
        "heading_cls": "res-h-harvard",
        "font_size": 13.5,
        "line_height": 1.38,
        "margin_x": 46,
        "margin_y": 40,
        "para_spacing": 5,
        "order": ["experience", "education", "certifications", "skills", "projects", "summary"],
    },
    "data-analytics": {
        "header_cls": "res-header-split",
        "heading_cls": "res-h-data",
        "font_size": 12.5,
        "line_height": 1.42,
        "margin_x": 40,
        "margin_y": 36,
        "para_spacing": 6,
        "order": ["summary", "skills", "experience", "projects", "education", "certifications"],
    },
    "healthcare-edu": {
        "header_cls": "res-header-classic",
        "heading_cls": "res-h-classic",
        "font_size": 12.5,
        "line_height": 1.46,
        "margin_x": 44,
        "margin_y": 40,
        "para_spacing": 7,
        "order": ["certifications", "summary", "experience", "education", "skills", "projects"],
    },
    "entry-level": {
        "header_cls": "res-header-centered",
        "heading_cls": "res-h-rule",
        "font_size": 12.5,
        "line_height": 1.44,
        "margin_x": 42,
        "margin_y": 38,
        "para_spacing": 7,
        "order": ["education", "projects", "skills", "experience", "summary", "certifications"],
    },
}

ALLOWED_TAGS = {
    "div", "p", "span", "br", "hr",
    "h1", "h2", "h3", "h4",
    "b", "strong", "i", "em", "u", "s", "strike", "del",
    "ul", "ol", "li", "blockquote", "a",
    "table", "thead", "tbody", "tr", "th", "td",
    "font",
}
VOID_TAGS = {"br", "hr"}
DROP_SUBTREE_TAGS = {"script", "style", "iframe", "object", "embed", "svg", "math"}
BLOCK_TEXT_TAGS = {"p", "div", "h1", "h2", "h3", "h4", "li", "tr", "br", "hr"}
ALLOWED_CSS_PROPS = {
    "font-family", "font-size", "font-weight", "font-style",
    "text-decoration", "text-align", "text-indent", "text-transform",
    "color", "background-color",
    "line-height", "letter-spacing", "white-space",
    "margin", "margin-top", "margin-bottom", "margin-left", "margin-right",
    "padding", "padding-top", "padding-bottom", "padding-left", "padding-right",
    "border", "border-color", "border-top", "border-top-color",
    "border-bottom", "border-bottom-color",
    "border-left", "border-left-color", "border-right", "border-collapse", "width", "vertical-align",
}
LEGACY_FONT_SIZES = {
    "1": "8pt",
    "2": "9.5pt",
    "3": "10.5pt",
    "4": "12pt",
    "5": "14pt",
    "6": "18pt",
    "7": "24pt",
}
COMMON_SECTION_HEADINGS = {
    "summary",
    "professional summary",
    "objective",
    "career objective",
    "profile",
    "experience",
    "work experience",
    "professional experience",
    "employment",
    "projects",
    "key projects",
    "selected projects",
    "skills",
    "technical skills",
    "core competencies",
    "education",
    "certifications",
    "licenses & certifications",
    "achievements",
    "awards",
    "languages",
}


# Python's built-in HTMLParser requires subclassing to filter tags and attributes safely
class SafeResumeHtmlParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.html_parts: list[str] = []
        self.text_parts: list[str] = []
        self.open_tags: list[str] = []
        self.skip_depth = 0

    def handle_starttag(self, tag: str, attrs: list[tuple[str, Optional[str]]]):
        tag = tag.lower()
        if tag in DROP_SUBTREE_TAGS:
            self.skip_depth += 1
            return
        if self.skip_depth > 0 or tag not in ALLOWED_TAGS:
            return
        if tag in BLOCK_TEXT_TAGS:
            self.text_parts.append("\n")

        attr_map: dict[str, str] = {}
        for attr_name, attr_val in attrs:
            attr_map[attr_name.lower()] = attr_val or ""

        # Convert legacy <font> tags to <span> so PyMuPDF preserves styling
        output_tag = "span" if tag == "font" else tag
        style_items: list[str] = []

        if tag == "font":
            if attr_map.get("color"):
                style_items.append(f"color: {attr_map['color']}")
            if attr_map.get("face"):
                style_items.append(f"font-family: {attr_map['face']}")
            legacy_size = attr_map.get("size", "").strip()
            if legacy_size in LEGACY_FONT_SIZES:
                style_items.append(f"font-size: {LEGACY_FONT_SIZES[legacy_size]}")

        if attr_map.get("style"):
            style_items.append(attr_map["style"])

        align_value = attr_map.get("align", "").strip().lower()
        if align_value in {"left", "center", "right", "justify"}:
            style_items.append(f"text-align: {align_value}")

        safe_styles: list[str] = []
        for declaration in "; ".join(style_items).split(";"):
            if ":" not in declaration:
                continue
            prop, val = declaration.split(":", 1)
            prop = prop.strip().lower()
            val = val.strip()
            if prop not in ALLOWED_CSS_PROPS or not val:
                continue
            lower_val = val.lower()
            if "url(" in lower_val or "expression(" in lower_val or "javascript:" in lower_val:
                continue
            if "@import" in lower_val or "<" in lower_val or ">" in lower_val:
                continue
            safe_val = val.replace('"', "'")
            safe_styles.append(f"{prop}: {safe_val}")

        output_attrs: list[str] = []

        # Preserve only allowlisted resume canvas classes
        raw_class = attr_map.get("class", "")
        if raw_class:
            safe_classes: list[str] = []
            for cls_name in raw_class.split():
                if cls_name in ALLOWED_CLASSES and cls_name not in safe_classes:
                    safe_classes.append(cls_name)
            if safe_classes:
                output_attrs.append(f'class="{" ".join(safe_classes)}"')

        if safe_styles:
            style_text = "; ".join(safe_styles)
            output_attrs.append(f'style="{html_escape(style_text, quote=True)}"')

        if output_tag == "a":
            href = attr_map.get("href", "").strip()
            if href.lower().startswith(("http://", "https://", "mailto:")):
                output_attrs.append(f'href="{html_escape(href, quote=True)}"')
                output_attrs.append('target="_blank"')
                output_attrs.append('rel="noopener noreferrer"')

        attr_text = f" {' '.join(output_attrs)}" if output_attrs else ""
        if output_tag in VOID_TAGS:
            self.html_parts.append(f"<{output_tag}{attr_text} />")
            return

        self.html_parts.append(f"<{output_tag}{attr_text}>")
        self.open_tags.append(output_tag)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, Optional[str]]]):
        if tag.lower() in VOID_TAGS and self.skip_depth == 0:
            self.handle_starttag(tag, attrs)

    def handle_endtag(self, tag: str):
        tag = tag.lower()
        if tag in DROP_SUBTREE_TAGS:
            if self.skip_depth > 0:
                self.skip_depth -= 1
            return
        if self.skip_depth > 0 or tag not in ALLOWED_TAGS:
            return
        if tag in BLOCK_TEXT_TAGS:
            self.text_parts.append("\n")

        output_tag = "span" if tag == "font" else tag
        if output_tag in VOID_TAGS or output_tag not in self.open_tags:
            return

        while self.open_tags:
            closed_tag = self.open_tags.pop()
            self.html_parts.append(f"</{closed_tag}>")
            if closed_tag == output_tag:
                break

    def handle_data(self, data: str):
        if self.skip_depth == 0:
            self.html_parts.append(html_escape(data, quote=False))
            self.text_parts.append(data)

    def finish(self) -> tuple[str, str]:
        while self.open_tags:
            self.html_parts.append(f"</{self.open_tags.pop()}>")

        plain_lines: list[str] = []
        for raw_line in "".join(self.text_parts).splitlines():
            clean_line = " ".join(raw_line.split())
            if clean_line:
                plain_lines.append(clean_line)

        return "".join(self.html_parts), "\n".join(plain_lines)


def clean_hex_color(value: Optional[str], fallback: str = "#181A1F") -> str:
    color = str(value or "").strip()
    if color.startswith("#") and len(color) in {4, 7}:
        all_hex = True
        for ch in color[1:]:
            if ch not in "0123456789abcdefABCDEF":
                all_hex = False
                break
        if all_hex:
            return color
    return fallback


def normalize_settings(raw: Optional[dict[str, Any]], default_paper_size: str = "Letter") -> dict[str, Any]:
    base = dict(DEFAULT_RESUME_SETTINGS)
    base["paperSize"] = "A4" if str(default_paper_size).lower() == "a4" else "Letter"

    if not isinstance(raw, dict):
        return base

    font_family = str(raw.get("fontFamily") or base["fontFamily"]).strip()
    if font_family and "<" not in font_family and ">" not in font_family and ";" not in font_family:
        base["fontFamily"] = font_family.replace('"', "'")[:120]

    try:
        font_size = float(raw.get("fontSize", base["fontSize"]))
        font_size = max(10.0, min(17.0, font_size))
        base["fontSize"] = int(font_size) if font_size.is_integer() else round(font_size, 1)
    except (TypeError, ValueError):
        pass

    try:
        line_height = float(raw.get("lineHeight", base["lineHeight"]))
        base["lineHeight"] = round(max(1.2, min(2.0, line_height)), 2)
    except (TypeError, ValueError):
        pass

    try:
        margin_x = float(raw.get("marginX", base["marginX"]))
        margin_x = max(20.0, min(72.0, margin_x))
        base["marginX"] = int(round(margin_x))
    except (TypeError, ValueError):
        pass

    try:
        margin_y = float(raw.get("marginY", base["marginY"]))
        margin_y = max(20.0, min(72.0, margin_y))
        base["marginY"] = int(round(margin_y))
    except (TypeError, ValueError):
        pass

    try:
        para_spacing = float(raw.get("paragraphSpacing", base["paragraphSpacing"]))
        para_spacing = max(2.0, min(20.0, para_spacing))
        base["paragraphSpacing"] = int(round(para_spacing))
    except (TypeError, ValueError):
        pass

    base["accentColor"] = clean_hex_color(raw.get("accentColor"), base["accentColor"])

    if "paperSize" in raw and raw["paperSize"] is not None:
        paper_raw = str(raw["paperSize"]).strip().lower()
        base["paperSize"] = "A4" if paper_raw == "a4" else "Letter"

    return base


def format_iso_utc(dt) -> str:
    if dt is None:
        return ""
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc).isoformat().replace("+00:00", "Z")
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def legacy_snapshot_to_html(resume: Resume, default_accent: str = "#181A1F") -> str:
    snapshot = resume.content_snapshot or {}
    if isinstance(snapshot.get("document_pages"), list) and snapshot["document_pages"]:
        non_empty_pages = [str(p or "").strip() for p in snapshot["document_pages"] if str(p or "").strip()]
        if non_empty_pages:
            return '<hr class="resume-page-break" />'.join(non_empty_pages)

    accent = clean_hex_color(default_accent, "#181A1F")

    # Legacy ats_classic structured resume format
    if isinstance(snapshot.get("personal_info"), dict):
        info = snapshot.get("personal_info") or {}
        full_name = str(info.get("full_name") or resume.title or "Your Name")
        contacts = [
            str(info[k]).strip()
            for k in ("email", "phone", "location", "linkedin", "github", "portfolio")
            if info.get(k) and str(info[k]).strip()
        ]
        html_out = (
            '<div class="res-header">'
            f"<h1>{html_escape(full_name)}</h1>"
            + (f'<div class="res-contact">{html_escape("  •  ".join(contacts))}</div>' if contacts else "")
            + "</div>"
        )
        summary = str(snapshot.get("professional_summary") or "").strip()
        if summary:
            html_out += (
                '<div class="res-section">'
                f'<h2 style="color:{accent};border-bottom-color:{accent}">SUMMARY</h2>'
                f"<p>{html_escape(summary)}</p></div>"
            )
        skills_groups = snapshot.get("skills") or []
        if skills_groups:
            lines = ""
            for group in skills_groups:
                if isinstance(group, dict):
                    items = [str(i).strip() for i in (group.get("items") or []) if str(i).strip()]
                    if items:
                        cat = str(group.get("category") or "Skills")
                        lines += f"<p><strong>{html_escape(cat)}:</strong> {html_escape(', '.join(items))}</p>"
                elif str(group).strip():
                    lines += f"<p>{html_escape(str(group).strip())}</p>"
            if lines:
                html_out += (
                    '<div class="res-section">'
                    f'<h2 style="color:{accent};border-bottom-color:{accent}">SKILLS</h2>'
                    f"{lines}</div>"
                )
        exps = snapshot.get("experience") or []
        if exps:
            blocks = ""
            for exp in exps:
                if not isinstance(exp, dict):
                    continue
                period = " – ".join(str(p).strip() for p in [exp.get("start_date"), exp.get("end_date")] if p and str(p).strip())
                bullets = "".join(f"<li>{html_escape(str(b).strip())}</li>" for b in (exp.get("bullet_points") or []) if str(b).strip())
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(exp.get("job_title") or ""))}</strong><span>{html_escape(period)}</span></div>'
                    f'<div class="res-subrow"><span>{html_escape(str(exp.get("company") or ""))}</span><span>{html_escape(str(exp.get("location") or ""))}</span></div>'
                    + (f"<ul>{bullets}</ul>" if bullets else "")
                    + "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">EXPERIENCE</h2>{blocks}</div>'
        projs = snapshot.get("projects") or []
        if projs:
            blocks = ""
            for proj in projs:
                if not isinstance(proj, dict):
                    continue
                tech = ", ".join(str(t).strip() for t in (proj.get("technologies") or []) if str(t).strip())
                bullets = "".join(f"<li>{html_escape(str(b).strip())}</li>" for b in (proj.get("bullet_points") or []) if str(b).strip())
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(proj.get("title") or ""))}</strong><span class="res-muted">{html_escape(tech)}</span></div>'
                    + (f"<ul>{bullets}</ul>" if bullets else "")
                    + "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">PROJECTS</h2>{blocks}</div>'
        edus = snapshot.get("education") or []
        if edus:
            blocks = ""
            for edu in edus:
                if not isinstance(edu, dict):
                    continue
                period = " – ".join(str(p).strip() for p in [edu.get("start_date"), edu.get("end_date")] if p and str(p).strip())
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(edu.get("degree") or ""))}</strong><span>{html_escape(period)}</span></div>'
                    f'<div class="res-subrow"><span>{html_escape(str(edu.get("institution") or ""))}</span><span>{html_escape(str(edu.get("grade") or ""))}</span></div>'
                    "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">EDUCATION</h2>{blocks}</div>'
        certs = snapshot.get("certifications") or []
        if certs:
            blocks = ""
            for cert in certs:
                if not isinstance(cert, dict):
                    continue
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(cert.get("name") or ""))}</strong><span>{html_escape(str(cert.get("date") or ""))}</span></div>'
                    f'<div class="res-subrow"><span>{html_escape(str(cert.get("issuer") or ""))}</span><span></span></div>'
                    "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">CERTIFICATIONS</h2>{blocks}</div>'
        return html_out

    # Legacy classic from-profile snapshot format
    if any(k in snapshot for k in ("full_name", "educations", "experiences", "summary")):
        full_name = str(snapshot.get("full_name") or resume.title or "Your Name")
        headline = str(snapshot.get("headline") or "").strip()
        contacts = [
            str(snapshot[k]).strip()
            for k in ("email", "phone", "location", "portfolio_url", "linkedin_url", "github_url")
            if snapshot.get(k) and str(snapshot[k]).strip()
        ]
        html_out = (
            '<div class="res-header">'
            f"<h1>{html_escape(full_name)}</h1>"
            + (f'<div class="res-headline">{html_escape(headline)}</div>' if headline else "")
            + (f'<div class="res-contact">{html_escape("  •  ".join(contacts))}</div>' if contacts else "")
            + "</div>"
        )
        summary = str(snapshot.get("summary") or "").strip()
        if summary:
            html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">SUMMARY</h2><p>{html_escape(summary)}</p></div>'
        exps = snapshot.get("experiences") or []
        if exps:
            blocks = ""
            for exp in exps:
                if not isinstance(exp, dict):
                    continue
                period = " – ".join(str(p).strip() for p in [exp.get("start_date"), exp.get("end_date")] if p and str(p).strip())
                bullets = "".join(f"<li>{html_escape(str(b).strip())}</li>" for b in (exp.get("highlights") or []) if str(b).strip())
                desc = str(exp.get("description") or "").strip()
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(exp.get("job_title") or ""))}</strong><span>{html_escape(period)}</span></div>'
                    f'<div class="res-subrow"><span>{html_escape(str(exp.get("company") or ""))}</span><span>{html_escape(str(exp.get("location") or ""))}</span></div>'
                    + (f"<p>{html_escape(desc)}</p>" if desc else "")
                    + (f"<ul>{bullets}</ul>" if bullets else "")
                    + "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">EXPERIENCE</h2>{blocks}</div>'
        projs = snapshot.get("projects") or []
        if projs:
            blocks = ""
            for proj in projs:
                if not isinstance(proj, dict):
                    continue
                tech = ", ".join(str(t).strip() for t in (proj.get("tech_stack") or []) if str(t).strip())
                desc = str(proj.get("description") or "").strip()
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(proj.get("name") or ""))}</strong><span class="res-muted">{html_escape(tech)}</span></div>'
                    + (f"<p>{html_escape(desc)}</p>" if desc else "")
                    + "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">PROJECTS</h2>{blocks}</div>'
        skills = [str(s).strip() for s in (snapshot.get("skills") or []) if str(s).strip()]
        if skills:
            html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">SKILLS</h2><p>{html_escape(", ".join(skills))}</p></div>'
        edus = snapshot.get("educations") or []
        if edus:
            blocks = ""
            for edu in edus:
                if not isinstance(edu, dict):
                    continue
                period = " – ".join(str(p).strip() for p in [edu.get("start_date"), edu.get("end_date")] if p and str(p).strip())
                details = str(edu.get("description") or edu.get("gpa") or "").strip()
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(edu.get("degree") or ""))}</strong><span>{html_escape(period)}</span></div>'
                    f'<div class="res-subrow"><span>{html_escape(str(edu.get("institution") or ""))}</span><span>{html_escape(details)}</span></div>'
                    "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">EDUCATION</h2>{blocks}</div>'
        certs = snapshot.get("certifications") or []
        if certs:
            blocks = ""
            for cert in certs:
                if not isinstance(cert, dict):
                    continue
                blocks += (
                    '<div class="res-block">'
                    f'<div class="res-row"><strong>{html_escape(str(cert.get("name") or ""))}</strong><span>{html_escape(str(cert.get("issue_date") or ""))}</span></div>'
                    f'<div class="res-subrow"><span>{html_escape(str(cert.get("issuer") or ""))}</span><span></span></div>'
                    "</div>"
                )
            if blocks:
                html_out += f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">CERTIFICATIONS</h2>{blocks}</div>'
        return html_out

    if resume.raw_text and resume.raw_text.strip():
        paragraphs = []
        for line in resume.raw_text.splitlines():
            clean_line = line.strip()
            if clean_line:
                paragraphs.append(f"<p>{html_escape(clean_line)}</p>")
        return (
            f'<div class="res-header"><h1>{html_escape(resume.title)}</h1></div>'
            f'<div class="res-section"><h2 style="color:{accent};border-bottom-color:{accent}">CONTENT</h2>'
            f'{"".join(paragraphs)}</div>'
        )
    return f'<div class="res-header"><h1>{html_escape(resume.title)}</h1></div>'


def format_resume_response(resume: Resume, user_paper_size: str = "Letter") -> dict[str, Any]:
    settings = normalize_settings(resume.settings, user_paper_size)
    html_content = resume.html if resume.html is not None else legacy_snapshot_to_html(resume, settings["accentColor"])
    template_id = resume.template_id if resume.template_id in VALID_TEMPLATE_IDS else "software-it"
    return {
        "id": str(resume.id),
        "title": resume.title,
        "role": resume.role or "General",
        "company": resume.company or "General",
        "templateId": template_id,
        "createdAt": format_iso_utc(resume.created_at),
        "updatedAt": format_iso_utc(resume.updated_at),
        "settings": settings,
        "html": html_content,
    }


class GenerateResumeRequest(BaseModel):
    jobTitle: str = ""
    jobDescription: str = ""
    company: str = "General"
    contextSource: str = "profile"
    previousResumeId: Optional[str] = None
    pastedContext: str = ""
    templateId: str = "software-it"
    accentColor: str = "#181A1F"
    fontFamily: str = "'Plus Jakarta Sans', sans-serif"


class ResumeUpdateRequest(BaseModel):
    title: Optional[str] = None
    role: Optional[str] = None
    company: Optional[str] = None
    templateId: Optional[str] = None
    html: Optional[str] = None
    settings: Optional[dict[str, Any]] = None


@router.get("")
def list_resumes(
    search: str = "",
    sort: str = "modified",
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Resume).filter(Resume.user_id == current_user.id)

    sort_key = sort.strip().lower()
    if sort_key == "alpha":
        query = query.order_by(func.lower(Resume.title).asc())
    elif sort_key == "created":
        query = query.order_by(Resume.created_at.desc())
    else:
        query = query.order_by(Resume.updated_at.desc())

    resumes = query.all()

    search_term = search.strip().lower()
    if search_term:
        filtered: list[Resume] = []
        for item in resumes:
            title_match = search_term in (item.title or "").lower()
            role_match = search_term in (item.role or "").lower()
            company_match = search_term in (item.company or "").lower()
            text_match = search_term in (item.raw_text or "").lower()
            if title_match or role_match or company_match or text_match:
                filtered.append(item)
        resumes = filtered

    user_paper = current_user.default_paper_size or "Letter"
    output: list[dict[str, Any]] = []
    for resume in resumes:
        output.append(format_resume_response(resume, user_paper))
    return output


@router.get("/{resume_id}")
def get_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        numeric_id = int(resume_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Resume not found")

    resume = (
        db.query(Resume)
        .filter(Resume.id == numeric_id, Resume.user_id == current_user.id)
        .first()
    )
    if resume is None:
        raise HTTPException(status_code=404, detail="Resume not found")

    return format_resume_response(resume, current_user.default_paper_size or "Letter")


@router.post("/generate", status_code=status.HTTP_201_CREATED)
def generate_resume(
    body: GenerateResumeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    template_id = body.templateId.strip() if body.templateId else "software-it"
    if template_id not in VALID_TEMPLATE_IDS:
        template_id = "software-it"

    accent = clean_hex_color(body.accentColor, "#181A1F")
    role_title = body.jobTitle.strip() or "Software Engineer"
    company_name = body.company.strip() or "General"
    source_mode = body.contextSource.strip().lower() or "profile"
    user_paper = current_user.default_paper_size or "Letter"

    tpl_spec = TEMPLATE_SPECS.get(template_id, TEMPLATE_SPECS["software-it"])
    settings = normalize_settings(
        {
            "fontFamily": body.fontFamily,
            "fontSize": tpl_spec["font_size"],
            "lineHeight": tpl_spec["line_height"],
            "marginX": tpl_spec["margin_x"],
            "marginY": tpl_spec["margin_y"],
            "paragraphSpacing": tpl_spec["para_spacing"],
            "accentColor": accent,
            "paperSize": user_paper,
        },
        user_paper,
    )

    profile = db.query(Profile).filter(Profile.user_id == current_user.id).first()

    # Build candidate input for Groq LLM based on selected contextSource
    profile_payload: dict[str, Any] = {
        "full_name": current_user.full_name or "",
        "email": current_user.email or "",
    }
    raw_candidate_text: Optional[str] = None

    if source_mode == "previous":
        if not body.previousResumeId:
            raise HTTPException(status_code=400, detail="Select a previous resume to tailor from.")
        try:
            prev_numeric_id = int(body.previousResumeId)
        except ValueError:
            raise HTTPException(status_code=404, detail="Previous resume not found.")
        prev_resume = (
            db.query(Resume)
            .filter(Resume.id == prev_numeric_id, Resume.user_id == current_user.id)
            .first()
        )
        if prev_resume is None:
            raise HTTPException(status_code=404, detail="Previous resume not found.")

        base_html = prev_resume.html if prev_resume.html is not None else legacy_snapshot_to_html(prev_resume, accent)
        p_extract = SafeResumeHtmlParser()
        p_extract.feed(base_html)
        p_extract.close()
        _, extracted_text = p_extract.finish()
        raw_candidate_text = (extracted_text or prev_resume.raw_text or "").strip()
        if not raw_candidate_text:
            raise HTTPException(status_code=400, detail="The selected previous resume has no readable content.")
        if profile:
            profile_payload.update(
                {
                    "phone": profile.phone,
                    "location": profile.location,
                    "linkedin": profile.linkedin_url,
                    "portfolio": profile.portfolio_url,
                }
            )

    elif source_mode == "paste":
        raw_candidate_text = body.pastedContext.strip()
        if not raw_candidate_text:
            raise HTTPException(status_code=400, detail="Please paste your background or resume text.")
        if profile:
            profile_payload.update(
                {
                    "phone": profile.phone,
                    "location": profile.location,
                    "linkedin": profile.linkedin_url,
                    "portfolio": profile.portfolio_url,
                }
            )

    else:
        if profile is None:
            raise HTTPException(
                status_code=400,
                detail="Please fill out your User Profile first, or choose Previous Resume / Copy & Paste.",
            )
        profile_skills = [ps.skill.name for ps in profile.profile_skills if ps.skill and ps.skill.name]
        if not profile_skills and not profile.experiences and not profile.projects and not profile.educations and not (profile.summary or "").strip():
            raise HTTPException(
                status_code=400,
                detail="Your User Profile is empty. Add skills, experience, projects, or education first (or use Copy & Paste).",
            )

        exp_payload = []
        for exp in profile.experiences:
            period_text = (exp.period or "").strip()
            if not period_text:
                start_t = exp.start_date.isoformat() if exp.start_date else ""
                end_t = "Present" if exp.is_current else (exp.end_date.isoformat() if exp.end_date else "")
                period_text = f"{start_t} – {end_t}" if (start_t and end_t) else (start_t or end_t)
            exp_payload.append(
                {
                    "job_title": exp.job_title or "",
                    "company": exp.company or "",
                    "location": exp.location or "",
                    "start_date": period_text,
                    "description": exp.description or "",
                    "highlights": list(exp.highlights or []),
                }
            )

        proj_payload = []
        for proj in profile.projects:
            proj_payload.append(
                {
                    "title": proj.name or "",
                    "technologies": list(proj.tech_stack or []),
                    "description": proj.description or "",
                    "project_url": proj.project_url,
                }
            )

        edu_payload = []
        for edu in profile.educations:
            period_text = (edu.period or "").strip()
            if not period_text:
                start_t = edu.start_date.isoformat() if edu.start_date else ""
                end_t = "Present" if edu.is_current else (edu.end_date.isoformat() if edu.end_date else "")
                period_text = f"{start_t} – {end_t}" if (start_t and end_t) else (start_t or end_t)
            edu_payload.append(
                {
                    "degree": edu.degree or "",
                    "institution": edu.institution or "",
                    "field_of_study": edu.field_of_study,
                    "start_date": period_text,
                    "grade": edu.gpa or edu.description,
                }
            )

        cert_payload = []
        for cert in profile.certifications:
            year_text = (cert.year or "").strip()
            if not year_text and cert.issue_date:
                year_text = str(cert.issue_date.year)
            cert_payload.append({"name": cert.name or "", "issuer": cert.issuer, "date": year_text})

        profile_payload = {
            "full_name": current_user.full_name or "",
            "email": current_user.email or "",
            "headline": profile.headline,
            "summary": profile.summary,
            "phone": profile.phone,
            "location": profile.location,
            "linkedin": profile.linkedin_url,
            "github": profile.github_url,
            "portfolio": profile.portfolio_url,
            "skills": profile_skills,
            "experience": exp_payload,
            "projects": proj_payload,
            "education": edu_payload,
            "certifications": cert_payload,
            "achievements": list(profile.achievements or []),
            "languages": list(profile.languages or []),
            "volunteering": list(profile.volunteering or []),
            "publications": list(profile.publications or []),
        }

    # Generate structured tailored resume using Groq LLM
    try:
        structured = generate_structured_resume(
            profile_payload=profile_payload,
            target_role=role_title,
            company=company_name if company_name != "General" else None,
            job_description=body.jobDescription or None,
            raw_candidate_text=raw_candidate_text,
        )
    except RuntimeError as err:
        msg = str(err)
        if msg.startswith("CONFIG_MISSING:"):
            raise HTTPException(status_code=503, detail=msg.split(": ", 1)[1])
        if msg.startswith("RATE_LIMIT:"):
            raise HTTPException(status_code=429, detail=msg.split(": ", 1)[1])
        raise HTTPException(status_code=502, detail=msg.split(": ", 1)[-1])

    # Always preserve authenticated identity fallbacks
    info = structured.personal_info
    full_name = info.full_name.strip() or current_user.full_name or "Your Name"
    email = info.email.strip() or current_user.email or ""
    phone = (info.phone or "").strip()
    location = (info.location or "").strip()
    portfolio = (info.portfolio or "").strip()
    linkedin = (info.linkedin or "").strip()
    github = (info.github or "").strip()
    if not info.full_name.strip():
        info.full_name = full_name
    if not info.email.strip():
        info.email = email

    contact_bits = [b for b in [email, phone, location, portfolio, linkedin, github] if b]

    tpl_spec = TEMPLATE_SPECS.get(template_id, TEMPLATE_SPECS["software-it"])
    header_cls = tpl_spec["header_cls"]
    heading_cls = tpl_spec["heading_cls"]
    heading_style = f'style="color:{accent};border-color:{accent}"'

    summary_title = (
        "EXECUTIVE SUMMARY"
        if template_id == "management"
        else ("PROFILE" if template_id == "graphic-design" else "SUMMARY")
    )
    exp_title = (
        "LEADERSHIP EXPERIENCE"
        if template_id == "management"
        else (
            "CLINICAL & PROFESSIONAL EXPERIENCE"
            if template_id == "healthcare-edu"
            else ("EXPERIENCE & INTERNSHIPS" if template_id == "entry-level" else "EXPERIENCE")
        )
    )
    proj_title = (
        "SELECTED CASE STUDIES"
        if template_id == "product-design"
        else (
            "SELECTED PROJECTS & PORTFOLIO"
            if template_id == "graphic-design"
            else ("CAMPAIGN HIGHLIGHTS" if template_id == "marketing" else "PROJECTS")
        )
    )
    skills_title = (
        "TECHNICAL SKILLS"
        if template_id in {"software-it", "data-analytics", "engineering"}
        else (
            "CORE COMPETENCIES"
            if template_id == "management"
            else (
                "DESIGN STACK & METHODS"
                if template_id == "product-design"
                else ("MARKETING STACK & SKILLS" if template_id == "marketing" else "SKILLS")
            )
        )
    )
    cert_title = (
        "LICENSES & CERTIFICATIONS"
        if template_id in {"healthcare-edu", "finance"}
        else "CERTIFICATIONS"
    )

    header_html = (
        f'<div class="res-header {header_cls}">'
        f'<h1 style="color:{accent}">{html_escape(full_name)}</h1>'
        f'<div class="res-headline">{html_escape(role_title)}</div>'
        f'<div class="res-contact">{html_escape("  |  ".join(contact_bits))}</div>'
        "</div>"
    )

    summary_text = structured.professional_summary.strip()
    summary_section = (
        '<div class="res-section">'
        f'<h2 class="{heading_cls}" {heading_style}>{summary_title}</h2>'
        f"<p>{html_escape(summary_text)}</p>"
        "</div>"
        if summary_text
        else ""
    )

    exp_html = ""
    for ai_exp in structured.experience:
        period_text = " – ".join(p.strip() for p in [ai_exp.start_date or "", ai_exp.end_date or ""] if p.strip())
        bullets_html = ""
        for bullet in ai_exp.bullet_points or []:
            b_clean = str(bullet).strip()
            if b_clean:
                bullets_html += f"<li>{html_escape(b_clean)}</li>"
        ul_part = f"<ul>{bullets_html}</ul>" if bullets_html else ""
        exp_html += (
            '<div class="res-block">'
            f'<div class="res-row"><strong>{html_escape(ai_exp.job_title or "")}</strong>'
            f'<span>{html_escape(period_text)}</span></div>'
            f'<div class="res-subrow"><span>{html_escape(ai_exp.company or "")}</span>'
            f'<span>{html_escape(ai_exp.location or "")}</span></div>'
            f"{ul_part}"
            "</div>"
        )
    exp_section = (
        '<div class="res-section">'
        f'<h2 class="{heading_cls}" {heading_style}>{exp_title}</h2>'
        f"{exp_html}"
        "</div>"
        if exp_html
        else ""
    )

    proj_html = ""
    for ai_proj in structured.projects:
        tech_text = ", ".join(str(t).strip() for t in (ai_proj.technologies or []) if str(t).strip())
        bullets_html = ""
        for bullet in ai_proj.bullet_points or []:
            b_clean = str(bullet).strip()
            if b_clean:
                bullets_html += f"<li>{html_escape(b_clean)}</li>"
        ul_part = f"<ul>{bullets_html}</ul>" if bullets_html else ""
        proj_html += (
            '<div class="res-block">'
            f'<div class="res-row"><strong>{html_escape(ai_proj.title or "")}</strong>'
            f'<span class="res-muted">{html_escape(tech_text)}</span></div>'
            f"{ul_part}"
            "</div>"
        )
    proj_section = (
        '<div class="res-section">'
        f'<h2 class="{heading_cls}" {heading_style}>{proj_title}</h2>'
        f"{proj_html}"
        "</div>"
        if proj_html
        else ""
    )

    skills_lines = ""
    for group in structured.skills:
        items = [str(i).strip() for i in (group.items or []) if str(i).strip()]
        if items:
            cat = group.category.strip()
            if cat:
                skills_lines += f"<p><strong>{html_escape(cat)}:</strong> {html_escape(', '.join(items))}</p>"
            else:
                skills_lines += f"<p>{html_escape(', '.join(items))}</p>"
    skills_section = (
        '<div class="res-section">'
        f'<h2 class="{heading_cls}" {heading_style}>{skills_title}</h2>'
        f"{skills_lines}"
        "</div>"
        if skills_lines
        else ""
    )

    edu_html = ""
    for ai_edu in structured.education:
        period_text = " – ".join(p.strip() for p in [ai_edu.start_date or "", ai_edu.end_date or ""] if p.strip())
        edu_html += (
            '<div class="res-block">'
            f'<div class="res-row"><strong>{html_escape(ai_edu.degree or "")}</strong>'
            f'<span>{html_escape(period_text)}</span></div>'
            f'<div class="res-subrow"><span>{html_escape(ai_edu.institution or "")}</span>'
            f'<span>{html_escape(ai_edu.grade or "")}</span></div>'
            "</div>"
        )
    edu_section = (
        '<div class="res-section">'
        f'<h2 class="{heading_cls}" {heading_style}>EDUCATION</h2>'
        f"{edu_html}"
        "</div>"
        if edu_html
        else ""
    )

    cert_html = ""
    for ai_cert in structured.certifications:
        cert_html += (
            '<div class="res-block">'
            f'<div class="res-row"><strong>{html_escape(ai_cert.name or "")}</strong>'
            f'<span>{html_escape(ai_cert.date or "")}</span></div>'
            + (f'<div class="res-subrow"><span>{html_escape(ai_cert.issuer or "")}</span><span></span></div>' if ai_cert.issuer else "")
            + "</div>"
        )
    cert_section = (
        '<div class="res-section">'
        f'<h2 class="{heading_cls}" {heading_style}>{cert_title}</h2>'
        f"{cert_html}"
        "</div>"
        if cert_html
        else ""
    )

    sections_map = {
        "summary": summary_section,
        "experience": exp_section,
        "projects": proj_section,
        "skills": skills_section,
        "education": edu_section,
        "certifications": cert_section,
    }
    ordered_sections = [sections_map[key] for key in tpl_spec["order"] if key in sections_map]

    raw_html = header_html + "".join(ordered_sections)

    parser = SafeResumeHtmlParser()
    parser.feed(raw_html)
    parser.close()
    safe_html, plain_text = parser.finish()

    resume_title = role_title
    if company_name and company_name != "General":
        resume_title = f"{role_title} — {company_name}"

    resume = Resume(
        user_id=current_user.id,
        profile_id=profile.id if profile else None,
        title=resume_title[:200],
        role=role_title[:200],
        company=company_name[:200],
        template_id=template_id,
        template_name=template_id,
        html=safe_html,
        raw_text=plain_text or None,
        settings=settings,
        content_snapshot=structured.model_dump(),
        is_primary=False,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    return format_resume_response(resume, user_paper)


@router.post("/generate-from-file", status_code=status.HTTP_201_CREATED)
async def generate_resume_from_file(
    file: UploadFile = File(...),
    jobTitle: str = Form(""),
    jobDescription: str = Form(""),
    company: str = Form("General"),
    templateId: str = Form("software-it"),
    accentColor: str = Form("#181A1F"),
    fontFamily: str = Form("'Plus Jakarta Sans', sans-serif"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    filename = file.filename or "Uploaded Resume.txt"
    lower_name = filename.lower()
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if lower_name.endswith(".pdf"):
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
        pages_text = [page.get_text("text") for page in doc]
        raw_text = "\n".join(pages_text)
        doc.close()
    elif lower_name.endswith(".docx"):
        doc = Document(io.BytesIO(file_bytes))
        parts = [p.text for p in doc.paragraphs if p.text.strip()]
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
                if row_text:
                    parts.append(row_text)
        raw_text = "\n".join(parts)
    elif lower_name.endswith(".txt"):
        raw_text = file_bytes.decode("utf-8", errors="replace")
    else:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a .pdf, .docx, or .txt file.",
        )

    cleaned_text = raw_text.replace("\r", "\n").strip()
    if not cleaned_text:
        raise HTTPException(
            status_code=400,
            detail="Could not extract readable text from the uploaded resume.",
        )

    body = GenerateResumeRequest(
        jobTitle=jobTitle,
        jobDescription=jobDescription,
        company=company,
        contextSource="paste",
        pastedContext=cleaned_text,
        templateId=templateId,
        accentColor=accentColor,
        fontFamily=fontFamily,
    )
    return generate_resume(body=body, current_user=current_user, db=db)


@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_resume_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    filename = file.filename or "Uploaded Resume.txt"
    lower_name = filename.lower()
    file_bytes = await file.read()

    if not file_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if lower_name.endswith(".pdf"):
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
        raw_pages = [page.get_text("text") for page in doc if page.get_text("text").strip()]
        doc.close()
    elif lower_name.endswith(".docx"):
        doc = Document(io.BytesIO(file_bytes))
        raw_pages = []
        current_parts: list[str] = []
        for p in doc.paragraphs:
            has_page_break = False
            for run in p.runs:
                if 'w:type="page"' in run._element.xml:
                    has_page_break = True
                    break
            if p.text.strip():
                current_parts.append(p.text)
            if has_page_break and current_parts:
                raw_pages.append("\n".join(current_parts))
                current_parts = []
        for table in doc.tables:
            for row in table.rows:
                row_text = " | ".join(c.text.strip() for c in row.cells if c.text.strip())
                if row_text:
                    current_parts.append(row_text)
        if current_parts:
            raw_pages.append("\n".join(current_parts))
    elif lower_name.endswith(".txt"):
        decoded = file_bytes.decode("utf-8", errors="replace")
        raw_pages = [seg for seg in decoded.split("\f") if seg.strip()]
    else:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a .pdf, .docx, or .txt file.",
        )

    cleaned_pages: list[list[str]] = []
    all_lines: list[str] = []
    for raw_page in raw_pages:
        page_lines: list[str] = []
        for raw_line in raw_page.replace("\r", "\n").splitlines():
            cleaned = " ".join(raw_line.split())
            if cleaned:
                page_lines.append(cleaned)
                all_lines.append(cleaned)
        if page_lines:
            cleaned_pages.append(page_lines)

    if not all_lines:
        raise HTTPException(status_code=400, detail="Could not extract text from the uploaded file.")

    clean_title = re.sub(r"\.[^/.]+$", "", filename).strip() or "Uploaded Resume"
    accent = "#181A1F"
    page_html_chunks: list[str] = []

    for page_idx, lines in enumerate(cleaned_pages):
        parts_html: list[str] = []
        body_start = 0

        if page_idx == 0:
            header_name = lines[0] if len(lines[0]) <= 80 else clean_title
            body_start = 1 if header_name == lines[0] else 0

            contact_line = ""
            if body_start < len(lines) and ("@" in lines[body_start] or "|" in lines[body_start] or "•" in lines[body_start]):
                contact_line = lines[body_start]
                body_start += 1

            parts_html.append(
                '<div class="res-header">'
                f"<h1>{html_escape(header_name)}</h1>"
                '<div class="res-headline">Imported Resume</div>'
                + (f'<div class="res-contact">{html_escape(contact_line)}</div>' if contact_line else "")
                + "</div>"
            )

        current_heading = "CONTENT" if page_idx == 0 else ""
        current_lines: list[str] = []

        for line in lines[body_start:]:
            normalized_heading = line.strip(" :–-").lower()
            is_known_heading = normalized_heading in COMMON_SECTION_HEADINGS
            is_caps_heading = (
                len(line) <= 40
                and line.isupper()
                and any(ch.isalpha() for ch in line)
            )
            if is_known_heading or (is_caps_heading and (not current_heading or current_lines)):
                if current_lines:
                    inner = ""
                    in_list = False
                    for entry in current_lines:
                        if entry.startswith(("-", "•", "*", "·", "▪")):
                            bullet = entry.lstrip("-•*·▪ ").strip()
                            if not in_list:
                                inner += "<ul>"
                                in_list = True
                            inner += f"<li>{html_escape(bullet)}</li>"
                        else:
                            if in_list:
                                inner += "</ul>"
                                in_list = False
                            inner += f"<p>{html_escape(entry)}</p>"
                    if in_list:
                        inner += "</ul>"
                    heading_tag = (
                        f'<h2 style="color:{accent};border-bottom-color:{accent}">{html_escape(current_heading.upper())}</h2>'
                        if current_heading
                        else ""
                    )
                    parts_html.append(f'<div class="res-section">{heading_tag}{inner}</div>')
                current_heading = line.strip(" :–-")
                current_lines = []
            else:
                current_lines.append(line)

        if current_lines:
            inner = ""
            in_list = False
            for entry in current_lines:
                if entry.startswith(("-", "•", "*", "·", "▪")):
                    bullet = entry.lstrip("-•*·▪ ").strip()
                    if not in_list:
                        inner += "<ul>"
                        in_list = True
                    inner += f"<li>{html_escape(bullet)}</li>"
                else:
                    if in_list:
                        inner += "</ul>"
                        in_list = False
                    inner += f"<p>{html_escape(entry)}</p>"
            if in_list:
                inner += "</ul>"
            heading_tag = (
                f'<h2 style="color:{accent};border-bottom-color:{accent}">{html_escape(current_heading.upper())}</h2>'
                if current_heading
                else ""
            )
            parts_html.append(f'<div class="res-section">{heading_tag}{inner}</div>')

        if parts_html:
            page_html_chunks.append("".join(parts_html))

    combined_html = '<hr class="resume-page-break" />'.join(page_html_chunks)
    parser = SafeResumeHtmlParser()
    parser.feed(combined_html)
    parser.close()
    safe_html, plain_text = parser.finish()

    user_paper = current_user.default_paper_size or "Letter"
    settings = normalize_settings(None, user_paper)

    resume = Resume(
        user_id=current_user.id,
        title=clean_title[:200],
        role="Imported Resume",
        company="Uploaded File",
        template_id="software-it",
        template_name="uploaded",
        html=safe_html,
        raw_text=plain_text or "\n".join(all_lines),
        settings=settings,
        content_snapshot={},
        is_primary=False,
    )
    db.add(resume)
    db.commit()
    db.refresh(resume)

    return format_resume_response(resume, user_paper)


@router.put("/{resume_id}")
def update_resume(
    resume_id: str,
    body: ResumeUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        numeric_id = int(resume_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Resume not found")

    resume = (
        db.query(Resume)
        .filter(Resume.id == numeric_id, Resume.user_id == current_user.id)
        .first()
    )
    if resume is None:
        raise HTTPException(status_code=404, detail="Resume not found")

    if body.html is not None and len(body.html) > 250_000:
        raise HTTPException(status_code=413, detail="Resume HTML content is too large.")

    if body.title is not None and body.title.strip():
        resume.title = body.title.strip()[:200]
    if body.role is not None:
        resume.role = body.role.strip()[:200] or "General"
    if body.company is not None:
        resume.company = body.company.strip()[:200] or "General"
    if body.templateId is not None and body.templateId.strip() in VALID_TEMPLATE_IDS:
        resume.template_id = body.templateId.strip()
        resume.template_name = body.templateId.strip()

    if body.html is not None:
        parser = SafeResumeHtmlParser()
        parser.feed(body.html)
        parser.close()
        safe_html, plain_text = parser.finish()
        resume.html = safe_html
        resume.raw_text = plain_text or None

    user_paper = current_user.default_paper_size or "Letter"
    if body.settings is not None:
        merged = dict(resume.settings or DEFAULT_RESUME_SETTINGS)
        merged.update(body.settings)
        resume.settings = normalize_settings(merged, user_paper)

    db.commit()
    db.refresh(resume)

    return format_resume_response(resume, user_paper)


@router.delete("/{resume_id}")
def delete_resume(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        numeric_id = int(resume_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Resume not found")

    resume = (
        db.query(Resume)
        .filter(Resume.id == numeric_id, Resume.user_id == current_user.id)
        .first()
    )
    if resume is None:
        raise HTTPException(status_code=404, detail="Resume not found")

    db.delete(resume)
    db.commit()
    return {"message": "Resume deleted", "id": str(numeric_id)}


@router.post("/{resume_id}/export-pdf")
@router.get("/{resume_id}/pdf")
def export_resume_pdf(
    resume_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        numeric_id = int(resume_id)
    except ValueError:
        raise HTTPException(status_code=404, detail="Resume not found")

    resume = (
        db.query(Resume)
        .filter(Resume.id == numeric_id, Resume.user_id == current_user.id)
        .first()
    )
    if resume is None:
        raise HTTPException(status_code=404, detail="Resume not found")

    user_paper = current_user.default_paper_size or "Letter"
    settings = normalize_settings(resume.settings, user_paper)
    raw_html = resume.html if resume.html is not None else legacy_snapshot_to_html(resume, settings["accentColor"])

    parser = SafeResumeHtmlParser()
    parser.feed(raw_html)
    parser.close()
    clean_html, _ = parser.finish()
    if not clean_html.strip():
        clean_html = "<p>&nbsp;</p>"

    paper_name = "a4" if settings["paperSize"] == "A4" else "letter"
    mediabox = pymupdf.paper_rect(paper_name)

    # Convert CSS pixels from frontend sliders to PDF points (1px = 0.75pt)
    margin_h = max(15.0, min(72.0, settings["marginX"] * 0.75))
    margin_v = max(15.0, min(72.0, settings["marginY"] * 0.75))
    content_rect = mediabox + (margin_h, margin_v, -margin_h, -margin_v)

    base_font_pt = max(7.0, min(16.0, settings["fontSize"] * 0.75))
    line_height = max(1.0, min(2.4, float(settings["lineHeight"])))
    para_gap_pt = max(1.0, min(20.0, settings["paragraphSpacing"] * 0.75))
    accent_color = clean_hex_color(settings["accentColor"], "#181A1F")

    lower_font = str(settings["fontFamily"]).lower()
    if "mono" in lower_font:
        font_css = "'Courier New', Courier, monospace"
    elif "sans-serif" in lower_font:
        font_css = "Helvetica, Arial, sans-serif"
    elif (
        "lora" in lower_font
        or "serif" in lower_font
        or "garamond" in lower_font
        or "merriweather" in lower_font
        or "playfair" in lower_font
    ):
        font_css = "Georgia, 'Times New Roman', serif"
    else:
        font_css = "Helvetica, Arial, sans-serif"

    user_css = f"""
    html, body {{
        margin: 0;
        padding: 0;
        font-family: {font_css};
        font-size: {base_font_pt:.2f}pt;
        line-height: {line_height:.2f};
        color: #181a1f;
    }}
    .res-header {{ margin-bottom: {para_gap_pt + 6:.2f}pt; }}
    .res-header-centered, .res-header-harvard, .res-header-classic {{ text-align: center; }}
    .res-header-editorial {{ border-left: 3pt solid {accent_color}; padding-left: 9pt; text-align: left; }}
    .res-header-exec {{ text-align: center; border-top: 1.5pt solid {accent_color}; border-bottom: 1.5pt solid {accent_color}; padding: 7pt 0; }}
    .res-header-minimal {{ border-bottom: 0.75pt solid #d0d5dd; padding-bottom: 7pt; text-align: left; }}
    .res-header-spec {{ border-bottom: 1.8pt solid {accent_color}; padding-bottom: 6pt; text-align: left; }}
    .res-header-accent-top {{ border-top: 3pt solid {accent_color}; padding-top: 8pt; text-align: left; }}
    .res-header-harvard {{ border-bottom: 0.75pt solid {accent_color}; padding-bottom: 6pt; }}
    .res-header-split {{ border-bottom: 1pt solid #e2e8f0; padding-bottom: 6pt; text-align: left; }}
    .res-header-classic {{ border-bottom: 0.75pt solid #cbd5e1; padding-bottom: 6pt; }}
    .res-header h1, h1 {{
        font-size: {base_font_pt * 2.0:.2f}pt;
        font-weight: bold;
        line-height: 1.15;
        margin: 0 0 3pt 0;
        color: #111317;
    }}
    .res-headline {{
        font-size: {base_font_pt * 1.08:.2f}pt;
        font-weight: bold;
        color: #464b57;
        margin-bottom: 3pt;
    }}
    .res-contact {{
        font-size: {base_font_pt * 0.88:.2f}pt;
        color: #5b616e;
    }}
    .res-section {{ margin-bottom: {para_gap_pt + 6:.2f}pt; }}
    .res-section h2, h2 {{
        font-size: {base_font_pt * 0.92:.2f}pt;
        font-weight: bold;
        text-transform: uppercase;
        letter-spacing: 0.7pt;
        color: {accent_color};
        border-bottom: 1pt solid {accent_color};
        padding-bottom: 2pt;
        margin: 8pt 0 4pt 0;
    }}
    h2.res-h-editorial {{ border-bottom: 2pt solid {accent_color}; padding-bottom: 2.5pt; letter-spacing: 1.1pt; }}
    h2.res-h-exec {{ border-top: 0.6pt solid #cbd5e1; border-bottom: 0.9pt solid {accent_color}; padding: 3pt 0 2pt 0; }}
    h2.res-h-minimal {{ border-bottom: 0.6pt solid #d0d5dd; letter-spacing: 1.2pt; font-size: {base_font_pt * 0.84:.2f}pt; }}
    h2.res-h-band {{ background-color: #f3f4f6; border-bottom: 1pt solid {accent_color}; padding: 2.5pt 5pt; }}
    h2.res-h-pip {{ border-bottom: none; border-left: 2.5pt solid {accent_color}; padding-left: 6pt; padding-bottom: 0; }}
    h2.res-h-harvard {{ border-bottom: 0.75pt solid {accent_color}; letter-spacing: 0.5pt; padding-bottom: 1.5pt; }}
    h2.res-h-data {{ border-bottom: 0.75pt solid #cbd5e1; border-left: 2.5pt solid {accent_color}; padding: 1pt 0 2pt 6pt; }}
    h2.res-h-classic {{ border-bottom: 0.75pt solid {accent_color}; letter-spacing: 0.9pt; }}
    .res-section p, p {{ margin: 0 0 {para_gap_pt:.2f}pt 0; }}
    .res-block {{ margin-bottom: {para_gap_pt + 2:.2f}pt; }}
    .res-row, .res-subrow {{ width: 100%; margin-bottom: 1.5pt; }}
    .res-subrow {{ font-size: {base_font_pt * 0.92:.2f}pt; color: #555b66; }}
    .res-muted {{ color: #555b66; font-size: {base_font_pt * 0.9:.2f}pt; }}
    ul, ol {{ margin: 2pt 0 {para_gap_pt:.2f}pt 0; padding-left: 14pt; }}
    li {{ margin: 1.5pt 0; }}
    a {{ color: {accent_color}; text-decoration: underline; }}
    .resume-page-break {{ page-break-before: always; break-before: page; border: none; height: 0; margin: 0; padding: 0; }}
    """

    page_chunks = re.split(
        r'<hr[^>]*class="[^"]*\bresume-page-break\b[^"]*"[^>]*\/?>',
        clean_html,
        flags=re.IGNORECASE,
    )
    if not page_chunks:
        page_chunks = ["<p>&nbsp;</p>"]

    recorded_links: list[tuple[int, tuple[float, float, float, float], str]] = []
    seen_links: set[tuple[int, tuple[float, float, float, float], str]] = set()
    current_page_idx = 0

    def record_link_pos(pos):
        href_val = str(getattr(pos, "href", "") or "").strip()
        if not href_val.lower().startswith(("http://", "https://", "mailto:")):
            return
        rect_tuple = tuple(round(float(v), 2) for v in pos.rect)
        if len(rect_tuple) != 4 or rect_tuple[2] <= rect_tuple[0] or rect_tuple[3] <= rect_tuple[1]:
            return
        key = (current_page_idx, rect_tuple, href_val)
        if key not in seen_links:
            seen_links.add(key)
            recorded_links.append(key)

    pdf_buffer = io.BytesIO()
    writer = pymupdf.DocumentWriter(pdf_buffer)
    for chunk in page_chunks:
        chunk_html = chunk if chunk.strip() else "<p>&nbsp;</p>"
        story = pymupdf.Story(
            html=f"<html><body>{chunk_html}</body></html>",
            user_css=user_css,
        )
        has_more = 1
        while has_more:
            device = writer.begin_page(mediabox)
            has_more, _ = story.place(content_rect)
            story.element_positions(record_link_pos)
            story.draw(device)
            writer.end_page()
            current_page_idx += 1
    writer.close()

    pdf_bytes = pdf_buffer.getvalue()
    if recorded_links:
        pdf_doc = pymupdf.open(stream=pdf_bytes, filetype="pdf")
        for page_idx, rect_tuple, href_val in recorded_links:
            if 0 <= page_idx < len(pdf_doc):
                pdf_doc[page_idx].insert_link(
                    {
                        "kind": pymupdf.LINK_URI,
                        "from": pymupdf.Rect(rect_tuple),
                        "uri": href_val,
                    }
                )
        pdf_bytes = pdf_doc.tobytes()
        pdf_doc.close()

    filename_chars: list[str] = []
    for char in (resume.title or "resume").strip():
        if char.isalnum() or char in {".", "_", "-"}:
            filename_chars.append(char)
        else:
            filename_chars.append("_")
    safe_title = "".join(filename_chars).strip("_") or "resume"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{safe_title}.pdf"'},
    )
