# AI Agent Maintenance & Sync Guide (`jafc.portfolio()`)

This repository is a static, zero-build portfolio for **Jorge Flores Hammond** (`jafh.dev` / GitHub Pages). Because there is no static-site generator compiling shared data into HTML, updating one project, role, or bio fact often requires updating several files together so nothing goes out of sync.

Follow the checklists below whenever you add or edit content.

---

## 1. Sync Checklists ("If You Change X, Also Update Y")

### A. Adding or Editing a Case Study / Project
1. **Case Study Page (`<slug>.html`):**
   - Use consistent eyebrow numbering (`Case Study 01`, `01B`, `02`, `03`, `04`, `05`, `06`, ...).
   - Provide both `[data-jargon-view="off"]` (casual register) and `[data-jargon-view="on"]` (professional register) blocks with `<jargon-toggle></jargon-toggle>`.
   - Update `<title>`, `<meta name="description">`, and `<meta name="keywords">` using `Jorge Flores Hammond`.
2. **Project Catalog (`data/projects_data.json`):**
   - Add or update the entry (`id`, `index`, `title`, `category`, `status`, `featured`, `has_interactive_demo`, `year`, `role`, `summary`, `impact`, `problem`, `solution`, `stack`, `case_study_url`, `live_url`).
   - Keep `has_interactive_demo` accurate (`true` if the page embeds a live iframe or local JS mini-app).
3. **Navbar Active-State Slugs (`js/components.js`):**
   - Add the new HTML filename slug (without `.html`) to `PROJECT_SLUGS` so the `Projects` nav link stays highlighted on that page.
4. **Projects Directory (`projects.html`):**
   - Update the `LIVE_DEMOS.INDEX` `<dl class="facts-list">` if the project has a case study, live URL, or embedded mini-app.
5. **Home Page (`index.html`):**
   - Update the Hero lead or Interactive Card Stack (`01`–`04`) if it's a flagship project.
   - Update `Interactive Case Study Mini-Apps` (`LIVE_SANDBOXES`) if it has a browser demo or live link.
   - Note: `js/home.js` automatically renders the first 3 items with `"featured": true` from `data/projects_data.json`.
6. **Personal Category Redirect (`personal.html`):**
   - If `"category": "personal"`, add its link to the redirect summary and button row in `personal.html`.
7. **Interactive Mini-App (`js/mini-apps.js`):**
   - If adding a new inline simulator or iframe embed, register its section ID in `ensureDisabledNotices()` (and `EXTERNAL_DEMO_LINKS` if hosted externally) so `cutTheCrap!` mode suspends and restores it cleanly.
8. **About & Resumes (`about.html`, `data/resume_data.json`, `assets/resumes/*.pdf`):**
   - If it's a work role, internship, or flagship project, update `about.html`'s Experience timeline and `data/resume_data.json`, then rebuild the PDFs (`python3 script/build_resumes.py`).
9. **Documentation (`README.md` and this `AGENTS.md`):**
   - Add the new file to the file tree in `README.md` and update the Live-Link Tracker below.

### B. Updating Bio, Name, Dates, or Work History
1. `index.html` (`<title>`, `<meta>`, hero kicker, `<h1>`, hero lead, pillars, CTA banner)
2. `about.html` (`<title>`, `<meta>`, `<h1>`, hero lead, `PROFILE.JSON` card, Experience timeline, Education, Contact)
3. `<title>` and `<meta>` tags across all other HTML pages (`projects.html`, `personal.html`, `photos.html`, `404.html`, and every case study `.html`)
4. `js/components.js` (`AppFooter` bio and copyright line)
5. `data/projects_data.json` (any affected `role`, `year`, `status`, `summary`, or `impact`)
6. `data/resume_data.json` -> then run `python3 script/build_resumes.py` to regenerate and verify all 3 1-page PDFs in `assets/resumes/`
7. `README.md` (header, file tree, contact block, copyright)

### C. Adding, Removing, or Renaming Wallpapers
1. Place full-res `.jpg` and `-min.jpg` thumbnails under `assets/wallpapers/<collection_name>/` (or run `script/renaming_fall.py` / `script/generate_gallery.py`).
2. Update `data/gallery_data.json` with clean human-readable `title` and `alt` values (never leave raw `camelCase` filenames as titles).
3. Update any hardcoded wallpaper counts in `index.html` (`"27 phone wallpapers"` / `"27 mobile wallpapers"`).

---

## 2. Writing Voice & Copy Rules

Load and follow `/jorge-writing-voice` (`~/.gemini/config/skills/jorge-writing-voice/SKILL.md`) before writing or editing copy:
- **Main pages, metadata, resumes, and `Jargon: ON` sections:** `professional` register (direct first-person, plain English, natural contractions like `I'm`, `don't`, `won't`, concrete details).
- **`Jargon: OFF` ("Plain English") sections:** `casual` register (warm, 1-on-1 storytelling, natural contractions, parenthetical asides `(...)`).
- **Banned AI Tells:**
  - Never use em-dash (`—`) chains in prose paragraphs (use parentheses `(...)`, commas, or periods).
  - Never use banned buzzwords (`delve`, `tapestry`, `moreover`, `furthermore`, `paradigm`, `synergy`, `multifaceted`, `imperative`, `comprehensive`, `testament`, `pivotal`, `underscore`, `streamline`, `robust`, `holistic`, `utilize`, `elevate`, `seamless`, `effortlessly`).
  - Prefer active first-person (`"I built it this way because..."`) over passive voice (`"Why it was written this way:"`, `"AI was used..."`).

---

## 3. Live-Link Status Tracker

| Project | Live Link Status | Details |
| :--- | :--- | :--- |
| **JMF Survey v1** (`jmf-survey.html`) | Live | Anonymized demo on Render (`jmfsurvey-demo.onrender.com`) + local JS fallback |
| **JMF Survey v2** (`jmf-survey-v2.html`) | Needs live demo | Staging for Jan 2027 (private client app); no public v2 sandbox yet |
| **BeeNight** (`beenight.html`) | Live | Public app on Render (`spelling-bee-3n84.onrender.com`) |
| **MLPP** (`mlpp-glossary.html`) | Live | Public site (`mayanlanguages.wiki`) + Render preview (`mlpp-anatomical-model-demo.onrender.com`) |
| **Family Captions** (`family-captions.html`) | Needs live demo | Inline light-table simulation only (`live_url: ""`) |
| **Timeline** (`timeline.html`) | Needs live demo | Local-only React/IndexedDB app + inline JS simulator (`live_url: ""`) |
| **ElizaPlaybill** (`eliza-playbill.html`) | Live | Anonymized 7-page demo (`playbill-demo.jafh.dev`) |
| **JMF WordPress Redesign** | Archived (`live_url: ""`) | Built 2021–2023; check if live theme is still active or keep archived |
| **Grupo Provea Inventory Ops** | Internal (`live_url: ""`) | Internal scripts; optional sanitized GitHub sample repo |

---

## 4. Verification Commands

Run these after edits before committing:

```bash
# 1. Validate JSON catalogs and resume data
python3 -c "import json; [json.load(open(p)) for p in ['data/projects_data.json','data/gallery_data.json','data/resume_data.json']]; print('JSON OK')"

# 2. Rebuild and verify all 3 1-page resume PDFs
python3 script/build_resumes.py

# 3. Run Jorge Voice Linter on extracted prose
python3 ~/.gemini/config/skills/jorge-writing-voice/scripts/check_voice.py <draft.txt> --register professional
```
