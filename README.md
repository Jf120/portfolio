# Jorge Flores (`jafc.portfolio()`)

> **Frontend & Full-Stack Software Engineer · Salt Lake City, UT · B.A.S. Software Engineering (Expected Summer 2027)**

## 📖 About This Project

Personal software engineering portfolio hosted on **GitHub Pages**, engineered with zero-dependency **HTML5, Modular Vanilla CSS, and ES6+ JavaScript** in a **Neo-Brutalist** design system supporting high-contrast **Light & Dark themes**.

Inspired by the builder craft in Linus Torvalds's *Just for Fun*, coding isn't confined to a 9-to-5—this portfolio balances verifiable full-stack client impact alongside interactive browser sandboxes and heartfelt personal projects built for family.

## 🏗️ Architecture & Interactive Mini-Apps

* **Core Stack:** Zero-build HTML5, Modular CSS (`tokens`, `base`, `components`, `pages`), and ES6+ Web Components (`js/components.js`)
* **Interactive Case Study Mini-Apps (`js/mini-apps.js`):** Live Vanilla JS browser sandboxes demonstrating real engineering constraints inside key case studies:
  1. **JMF Survey (`jmf-survey.html`):** Accent-insensitive peer disambiguation, ordered rankings (`Wt 5, 4, 3`), live updating `5×5` weighted sociometric adjacency matrix, and CSV download.
  2. **BeeNight (`beenight.html`):** Synced Mobile Host Teleprompter <-> Living-Room TV Broadcast Stage + procedural Web Audio API sound synthesizer (for our deployed **TypeScript 5.5 + Socket.IO** app at [spelling-bee-3n84.onrender.com](https://spelling-bee-3n84.onrender.com/)).
  3. **MLPP Glossary (`mlpp-glossary.html`):** Fall 2026 Drupal Web Development Internship case study with direct links to the live platform at [mayanlanguages.wiki](https://mayanlanguages.wiki).
  4. **Family Captions (`family-captions.html`):** Reunion light-table, multi-contributor switcher, transactional `caption_history` snapshot log on note edits, and live `.txt` sidecar generation.
  5. **Timeline (`timeline.html`):** 3-tier EXIF/regex/review date resolver, lazy `heic2any` drop simulator, UTC-midnight vs. `parseLocalDateInput` timezone guard, and `IndexedDB` (`by-timestamp`) chronicle stepper.
  6. **ElizaPlaybill (`eliza-playbill.html`):** Embedded 7-page interactive Playbill demo hosted at [playbill-demo.jafh.dev](https://playbill-demo.jafh.dev/) with swipe/drag/keyboard page turning, clickable song tributes, and Desktop/Mobile views.
* **Data-Driven Catalogs:** JSON manifests inside `data/projects_data.json` and `data/gallery_data.json`.

```text
├── index.html            # Recruiter-clear hero, 4-card interactive deck, Top-3 Featured Projects (JMF, BeeNight, MLPP), Philosophy & Photos
├── projects.html         # Unified filterable archive (Engineering, Personal, Design & Web, Automation) + Quick Spec modal
├── jmf-survey.html       # Case study + Matrix Mini-App: Multi-tenant PHP 8.1 & MongoDB SNA survey platform (~4,000 users)
├── beenight.html         # Case study + Stage/Audio Mini-App: TypeScript 5.5, React 18 & Socket.IO live spelling bee SaaS
├── mlpp-glossary.html    # Case study: MLPP (mayanlanguages.wiki) Fall 2026 Drupal Web Dev Internship
├── family-captions.html  # Case study + Light-Table Mini-App: React + Express + node:sqlite (WAL) 20k+ photo archive
├── timeline.html         # Case study + Date/Timezone Mini-App: Local-first React 19, TypeScript 6 & IndexedDB photo chronicle
├── eliza-playbill.html   # Case study + Playbill Mini-App: Zero-dependency 7-page Broadway Playbill birthday SPA
├── about.html            # Full reverse-chronological CV, Summer 2027 Ensign/BYU-I credentials, toolkit, and print-ready styles
├── photos.html           # 27 original road & landscape mobile wallpapers with lightbox and downloads
├── personal.html         # Graceful redirect -> ./projects.html?category=personal
├── 404.html              # Custom GitHub Pages 404 handler
├── css/                  # Design tokens, base + print CSS, reusable components, and mini-app layouts
├── js/                   # Theme toggle, Web Components, card stack, interactive mini-apps, projects & gallery controllers
├── data/                 # JSON manifests for projects and wallpaper collections
├── assets/               # Icons, fallback graphic, and full-res / thumbnail wallpaper sets
└── script/               # Python helper scripts for renaming and indexing wallpapers
```

## 📬 Contact

* **Jorge Flores**
* **Location:** Salt Lake City, UT
* **Email:** jafc120@gmail.com
* **LinkedIn:** [linkedin.com/in/ja-flores/](https://www.linkedin.com/in/ja-flores/)
* **GitHub:** [github.com/Jf120](https://github.com/Jf120)

---
*© 2025–2026 Jorge Flores. All rights reserved.*
