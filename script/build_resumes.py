#!/usr/bin/env python3
"""Build ATS-ready, single-column PDF resumes from data/resume_data.json."""

from __future__ import annotations

import html
import json
import subprocess
import tempfile
from pathlib import Path
from typing import Callable

ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = ROOT_DIR / "data" / "resume_data.json"
TEMPLATE_PATH = ROOT_DIR / "script" / "templates" / "resume.html"
CSS_PATH = ROOT_DIR / "script" / "templates" / "resume.css"
OUTPUT_DIR = ROOT_DIR / "assets" / "resumes"
CHROMIUM_BIN = "/usr/bin/chromium"


def esc(value: object) -> str:
    """Escape text safely for HTML output."""
    return html.escape(str(value or ""), quote=True)


def load_resume_data(path: Path) -> dict:
    """Load and validate the shared resume JSON data."""
    if not path.is_file():
        raise FileNotFoundError(f"Missing resume data file: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def render_header(profile: dict, variant: dict) -> str:
    """Render the single-column header with plain-text clickable links."""
    contact_parts = [
        f'<a href="{esc(profile["phone_href"])}">{esc(profile["phone"])}</a>',
        f'<a href="{esc(profile["email_href"])}">{esc(profile["email"])}</a>',
        *[
            f'<a href="{esc(link["href"])}">{esc(link["label"])}</a>'
            for link in profile["links"]
        ],
        esc(profile["languages"]),
    ]
    joined_contacts = '<span class="contact-sep">|</span>'.join(contact_parts)
    return (
        '<header class="resume-header">'
        '<div class="header-top">'
        f'<h1 class="resume-name">{esc(profile["name"])}</h1>'
        f'<span class="resume-location">{esc(profile["location"])}</span>'
        "</div>"
        f'<p class="resume-subtitle">{esc(variant["subtitle"])}</p>'
        f'<p class="contact-line">{joined_contacts}</p>'
        "</header>"
    )


def render_summary_section(variant: dict) -> str:
    """Render the summary section."""
    return (
        '<section class="resume-section">'
        '<h2 class="section-title">Summary</h2>'
        f'<p class="summary-text">{esc(variant["summary"])}</p>'
        "</section>"
    )


def render_skills_section(variant: dict) -> str:
    """Render categorized skills lines."""
    rows = "".join(
        '<li class="skill-row">'
        f'<span class="skill-label">{esc(group["category"])}:</span> '
        f'<span>{esc(group["items"])}</span>'
        "</li>"
        for group in variant["skills"]
    )
    return (
        '<section class="resume-section">'
        '<h2 class="section-title">Skills</h2>'
        f'<ul class="skills-list">{rows}</ul>'
        "</section>"
    )


def render_bullets(bullets: list[str]) -> str:
    """Render a bullet list if non-empty."""
    if not bullets:
        return ""
    items = "".join(f"<li>{esc(text)}</li>" for text in bullets)
    return f'<ul class="entry-bullets">{items}</ul>'


def render_experience_section(variant: dict) -> str:
    """Render reverse-chronological work and leadership experience."""
    entries = []
    for item in variant["experience"]:
        meta = f'{esc(item["organization"])} ({esc(item["location"])})'
        entries.append(
            '<article class="entry">'
            '<div class="entry-header">'
            f'<div class="entry-title-group">{esc(item["role"])} '
            f'<span class="entry-org">| {meta}</span></div>'
            f'<span class="entry-dates">{esc(item["dates"])}</span>'
            "</div>"
            f'{render_bullets(item["bullets"])}'
            "</article>"
        )
    return (
        '<section class="resume-section">'
        '<h2 class="section-title">Experience</h2>'
        f'{"".join(entries)}'
        "</section>"
    )


def render_projects_section(variant: dict) -> str:
    """Render selected projects with live links."""
    entries = []
    for proj in variant["projects"]:
        link_html = ""
        if proj.get("url"):
            link_label = proj.get("url_label") or proj["url"]
            link_html = (
                f'<span class="entry-dates">'
                f'<a href="{esc(proj["url"])}">{esc(link_label)}</a>'
                "</span>"
            )
        entries.append(
            '<article class="entry">'
            '<div class="entry-header">'
            f'<div class="entry-title-group">{esc(proj["name"])}</div>'
            f"{link_html}"
            "</div>"
            f'<p class="entry-submeta">{esc(proj["meta"])}</p>'
            f'{render_bullets(proj["bullets"])}'
            "</article>"
        )
    return (
        '<section class="resume-section">'
        '<h2 class="section-title">Projects</h2>'
        f'{"".join(entries)}'
        "</section>"
    )


def render_education_section(data: dict) -> str:
    """Render shared education and certificate items."""
    entries = []
    for edu in data["education"]:
        entries.append(
            '<article class="entry">'
            '<div class="entry-header">'
            f'<div class="entry-title-group">{esc(edu["degree"])} '
            f'<span class="entry-org">| {esc(edu["school"])} ({esc(edu["location"])})</span></div>'
            f'<span class="entry-dates">{esc(edu["dates"])}</span>'
            "</div>"
            f'<p class="entry-submeta">{esc(edu["details"])}</p>'
            "</article>"
        )
    return (
        '<section class="resume-section">'
        '<h2 class="section-title">Education</h2>'
        f'{"".join(entries)}'
        "</section>"
    )


def render_sections(data: dict, variant: dict) -> str:
    """Assemble resume sections in the variant's declared order."""
    builders: dict[str, Callable[[], str]] = {
        "summary": lambda: render_summary_section(variant),
        "skills": lambda: render_skills_section(variant),
        "experience": lambda: render_experience_section(variant),
        "projects": lambda: render_projects_section(variant),
        "education": lambda: render_education_section(data),
    }
    return "".join(builders[key]() for key in variant["section_order"])


def build_variant_html(template: str, css: str, data: dict, variant: dict) -> str:
    """Populate the HTML template for one resume variant."""
    title = f'{data["profile"]["name"]} - Resume ({variant["label"]})'
    replacements = {
        "{{document_title}}": esc(title),
        "{{css}}": css,
        "{{variant_id}}": esc(variant["id"]),
        "{{header}}": render_header(data["profile"], variant),
        "{{sections}}": render_sections(data, variant),
    }
    rendered = template
    for placeholder, value in replacements.items():
        rendered = rendered.replace(placeholder, value)
    return rendered


def export_pdf_with_chromium(
    html_path: Path, pdf_path: Path, user_data_dir: Path
) -> None:
    """Print an HTML document to a vector PDF via headless Chromium."""
    command = [
        CHROMIUM_BIN,
        "--headless",
        "--disable-gpu",
        "--no-sandbox",
        "--disable-dev-shm-usage",
        f"--user-data-dir={user_data_dir}",
        "--no-pdf-header-footer",
        f"--print-to-pdf={pdf_path}",
        html_path.resolve().as_uri(),
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=False)
    if result.returncode != 0 or not pdf_path.is_file():
        raise RuntimeError(
            f"Chromium failed for {pdf_path.name}: {result.stderr.strip()}"
        )


def verify_pdf(pdf_path: Path, expected_terms: list[str]) -> None:
    """Verify the generated PDF is exactly 1 US Letter page with linear text."""
    info = subprocess.run(
        ["pdfinfo", str(pdf_path)], capture_output=True, text=True, check=True
    ).stdout
    if "Pages:           1" not in info and "Pages:          1" not in info:
        page_line = next((ln for ln in info.splitlines() if ln.startswith("Pages:")), info)
        raise ValueError(f"{pdf_path.name} expected 1 page, got: {page_line}")

    extracted = subprocess.run(
        ["pdftotext", str(pdf_path), "-"], capture_output=True, text=True, check=True
    ).stdout
    for term in expected_terms:
        if term not in extracted:
            raise ValueError(f"{pdf_path.name} missing expected text: {term}")


def main() -> None:
    """Generate and verify all resume PDFs."""
    data = load_resume_data(DATA_PATH)
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    css = CSS_PATH.read_text(encoding="utf-8")
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    profile = data["profile"]
    required_terms = [
        profile["name"],
        profile["phone"],
        profile["email"],
        "jafh.dev",
        "Bilingual",
    ]

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        chrome_profile = tmp_path / "chrome-profile"
        chrome_profile.mkdir(parents=True, exist_ok=True)
        for variant in data["variants"]:
            html_file = tmp_path / f"{variant['id']}.html"
            pdf_file = OUTPUT_DIR / variant["filename"]
            html_file.write_text(
                build_variant_html(template, css, data, variant), encoding="utf-8"
            )
            export_pdf_with_chromium(html_file, pdf_file, chrome_profile)
            verify_pdf(pdf_file, required_terms)
            print(f"Built & verified: {pdf_file.relative_to(ROOT_DIR)}")


if __name__ == "__main__":
    main()
