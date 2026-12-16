# Jorge Flores Hammond (`jafc.portfolio()`)

> **Frontend & Full-Stack Software Engineer · Salt Lake City, UT · B.A.S. Software Engineering (Expected Summer 2027)**

## About This Project

Personal software engineering portfolio hosted on **GitHub Pages**, built with zero-dependency **HTML5, Modular Vanilla CSS, and ES6+ JavaScript** in a **Neo-Brutalist** design system supporting high-contrast **Light & Dark themes** plus a raw HTML **cutTheCrap!** mode.

Inspired by Linus Torvalds's *Just for Fun*, this portfolio pairs client and internship engineering work with interactive browser sandboxes and personal builds made for family.

## Architecture & Interactive Mini-Apps

* **Core Stack:** Zero-build HTML5, Modular CSS (`tokens`, `base`, `components`, `pages`, `cut-the-crap`), and ES6+ Web Components (`js/components.js`)
* **Reading & Theme Controls:** `Jargon: OFF / ON` toggle (`js/jargon-toggle.js`) switching every case study between casual plain-English stories and technical architecture breakdowns, plus Light/Dark and `cutTheCrap!` toggles (`js/theme.js`)
* **Interactive Case Study Mini-Apps (`js/mini-apps.js`):**
  1. **JMF Survey v1 (`jmf-survey.html`):** Embedded Render demo (`jmfsurvey-demo.onrender.com`) + local JS fallback with accent-insensitive peer search, ordered rankings (`Wt 5, 4, 3`), live `5×5` weighted adjacency matrix, and CSV download.
  2. **BeeNight (`beenight.html`):** Live public app on Render (`spelling-bee-3n84.onrender.com`) built in TypeScript 5.5, React 18, Socket.IO, BroadcastChannel, and Web Audio API.
  3. **MLPP Glossary (`mlpp-glossary.html`):** Fall 2026 Drupal 10 internship case study with an embedded English/Español anatomical preview (`mlpp-anatomical-model-demo.onrender.com`) and links to [mayanlanguages.wiki](https://mayanlanguages.wiki).
  4. **Family Captions (`family-captions.html`):** Reunion light-table, multi-contributor switcher, transactional `caption_history` snapshot log on note edits, and live `.txt` sidecar generation.
  5. **Timeline (`timeline.html`):** 3-tier EXIF/regex/review date resolver, lazy `heic2any` drop simulator, UTC-midnight vs. `parseLocalDateInput` timezone guard, and `IndexedDB` (`by-timestamp`) chronicle stepper.
  6. **ElizaPlaybill (`eliza-playbill.html`):** Embedded 7-page interactive Playbill demo hosted at [playbill-demo.jafh.dev](https://playbill-demo.jafh.dev/) with swipe/drag/keyboard page turning, clickable song tributes, and Desktop/Mobile views.
* **Data-Driven Catalogs & Resumes:** JSON manifests in `data/projects_data.json`, `data/gallery_data.json`, and `data/resume_data.json` (used by `script/build_resumes.py` to generate the 3 PDF resumes in `assets/resumes/`).

```text
├── AGENTS.md             # AI maintenance checklists, voice rules, and live-link tracker
├── index.html            # Hero, 4-card interactive deck, Top-3 Featured Projects, Philosophy & Photos
├── projects.html         # Unified filterable archive (Engineering, Personal, Design & Web, Automation) + Quick Spec modal
├── jmf-survey.html       # Case Study 01 + Matrix Mini-App: PHP 8.1 & MongoDB SNA survey platform (v1)
├── jmf-survey-v2.html    # Case Study 01B: TypeScript, Next.js 15, Supabase PostgreSQL & Vercel rebuild (v2)
├── beenight.html         # Case Study 02: TypeScript 5.5, React 18 & Socket.IO live spelling bee app
├── mlpp-glossary.html    # Case Study 03: MLPP (mayanlanguages.wiki) Fall 2026 Drupal 10 internship
├── family-captions.html  # Case Study 04 + Light-Table Mini-App: React + Express + node:sqlite (WAL) 20k+ photo archive
├── timeline.html         # Case Study 05 + Date/Timezone Mini-App: Local-first React 19, TypeScript 6 & IndexedDB chronicle
├── eliza-playbill.html   # Case Study 06 + Playbill Mini-App: Zero-dependency 7-page Broadway Playbill birthday SPA
├── about.html            # Reverse-chronological CV, 3-track PDF resume picker, Ensign/BYU-I credentials, and toolkit
├── photos.html           # 27 original road & landscape mobile wallpapers with lightbox and full-res downloads
├── personal.html         # Graceful redirect -> ./projects.html?category=personal
├── 404.html              # Custom GitHub Pages 404 handler
├── css/                  # Design tokens, base + print CSS, reusable components, and cutTheCrap! styles
├── js/                   # Theme/variant toggle, jargon toggle, Web Components, card stack, mini-apps, catalog controllers
├── data/                 # JSON manifests for projects, wallpaper collections, and 3-track resume data
├── assets/               # Icons, fallback graphic, generated PDF resumes, and wallpaper sets
└── script/               # Python scripts for gallery generation and Chromium PDF resume builds
```

## Contact

* **Jorge Flores Hammond**
* **Location:** Salt Lake City, UT
* **Email:** jafc120@gmail.com
* **LinkedIn:** [linkedin.com/in/ja-flores/](https://www.linkedin.com/in/ja-flores/)
* **GitHub:** [github.com/Jf120](https://github.com/Jf120)

---
*© 2025–2026 Jorge Flores Hammond. All rights reserved.*
