# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [2.4.0] - 2026-12-25

### Changed & Added
- **Migrated `trimui.vndns.net` → `kvos.vndns.net` across the entire site**:
  - Updated live ecosystem review API polling & POST endpoints (`EcosystemReviewsSection.jsx`), data scripts (`fetch-ecosystem-feedbacks.mjs`), SEO JSON-LD (`index.html`), LLM profiles (`llms.txt`, `public/llms.txt`, `public/llms-full.txt`), dynamic copy, terminal easter egg, cursor animations, and print metadata.
- **Expanded `KV-BB` (`https://bb.vndns.net`) BlackBerry 10 Ecosystem Showcase**:
  - Highlighted the 158-app BlackBerry Classic Q20 / Passport ecosystem (`KV-BB Store v4.0.1`, `KV Zalo v1.9.27`, `KV Messenger v0.1.29`, `KV WhatsApp Beta`, isolated Go 1.25/1.26 daemons on K3s, `admin.bb.vndns.net` RFC 6238 TOTP 2FA WAF console & BLA Counter-REA hardening) across `dev.js`, `creative.js`, `short.js`, `Projects.jsx`, `EcosystemReviewsSection.jsx` (new `bb.vndns.net` filter pill + 4 community reviews + `Launch KV-BB` button), `EasterEgg.jsx`, `index.html`, and `llms*.txt`.

---

## [2.3.2] - 2026-12-13

### Added
- **Ink-Saving White Paper Print Edition (`public/Khoa_Vo_Creative_AI_Lead_CV_Print.pdf`, `src/App.jsx`, `src/data/personal.js`)**:
  - Added `Print (White)` switcher button (with `Printer` icon and `?mode=print` URL support) inside the CV preview modal to view or directly download the 12-spread pure-white Gallery Paper Print Edition (150 DPI, 2.31 MB FastWebView).
  - Bumped `PDF_CACHE_VERSION` to `2.3.2` for instant browser cache refresh.

---

## [2.3.1] - 2026-12-10

### Fixed
- **PDF Cache-Busting (`src/App.jsx`, `src/data/personal.js`)**:
  - Appended `?v=2.3.1` (`PDF_CACHE_VERSION`) to embedded PDF `<iframe>`, Open-in-Tab `<a>`, and direct download `fetch()` URLs so returning visitors bypass the 7-day Nginx `.pdf` cache automatically after releases.

---

## [2.3.0] - 2026-12-10

### Added & Updated
- **New 12-Spread 16:9 Behance Creative Portfolio PDF (`public/Khoa_Vo_Creative_AI_Lead_CV.pdf`)**:
  - Replaced the legacy 8-page portrait Creative PDF (6.1 MB) with the new 12-spread obsidian-noir 16:9 Behance monograph showcasing AI Creative Lead & Manager leadership, local GPU pipelines (MV Pipeline Studio 2.0, FASHION 12-panel lookbook, Fineline 2025, GAM Esports), and multi-device flagship ecosystems (`syno.vndns.net`, `bb.vndns.net`, `vietc.khoavo.myds.me`, `t.khoavo.vndns.net`).
  - Compressed with Ghostscript sRGB & FastWebView linearization down to **1.2 MB** (83% smaller than raw print) for instant loading on slow connections in Vietnam.
  - Added companion 1-page A4 ATS resume (`public/Khoa_Vo_AI_Creative_Manager_CV_ATS.pdf`, 76 KB FastWebView).
- **Lightweight IT & Full Dual-Track PDFs + Streaming (`nginx.conf`, `src/App.jsx`)**:
  - Compressed `Khoa_Vo_Security_Architect_CV.pdf` (1.9 MB -> 496 KB) and rebuilt merged 18-page `Khoa_Vo_Full_Portfolio_CV.pdf` (7.8 MB -> 1.7 MB).
  - Updated in-app PDF preview modal badges (`Creative (12p)`, `IT (6p)`, `Full (18p)`) and enabled explicit `Accept-Ranges: bytes` header for `.pdf` routes in `nginx.conf`.

---

## [2.2.1] - 2026-11-25

### Updated
- **IT & Security Architect Portfolio PDF Live & Simulator Screenshots (`cv/`)**:
  - Replaced all static/embedded IT application screenshots in `cv/src/it-portfolio.html` and `public/Khoa_Vo_Security_Architect_CV.pdf` (plus merged `public/Khoa_Vo_Full_Portfolio_CV.pdf`) with fresh captures from running runtimes and native emulators (`cv/scripts/capture-it-screenshots.mjs`).
  - Added live KV-OS v2.5.35 WebUI Monolog views (Home, 24-App Launcher, 3-Level Settings Tree), a live native Rust `/dev/fb0` desktop simulator capture (`file-native` v1.4.1 on Smart Pro S), live `syno.vndns.net` 12-package catalog, live `KV-Tube` container UI, and live English `tv.vndns.net` v1.1.0 storefront.
  - Updated `cv/scripts/fetch-assets.py` so static asset sync preserves live-captured IT screenshots and tuned `cv/src/it-styles.css` aspect framing on Pages 1, 4, and 5; left the 8-page Creative Manager CV (`Khoa_Vo_Creative_AI_Lead_CV.pdf`) untouched.

---

## [2.2.0] - 2026-11-25

### Added & Updated
- **Dual-Phase White A4 Printable Portfolio & Executive CV PDFs (`cv/`)**:
  - Published refreshed 8-page Creative Manager Portfolio & Executive CV PDF (`Khoa_Vo_Creative_AI_Lead_CV.pdf`), 6-page IT Systems, Embedded OS & Security Architect Portfolio & CV PDF (`Khoa_Vo_Security_Architect_CV.pdf`), and 14-page merged Full Portfolio PDF (`Khoa_Vo_Full_Portfolio_CV.pdf`).
  - Replaced legacy `Ola`/`Stripper` highlights with the four live ecosystems: **KV-TrimUI & KV-OS** (`kvos.vndns.net`), **KV-Syno** (`syno.vndns.net`), **KV-TV Store** (`tv.vndns.net`), and **Viet+ / VietC** (`vietc.khoavo.myds.me`).
  - Integrated the white A4 print HTML/PDF generator workspace under `cv/`.
- **Native PDF Preview & No-Cache Delivery (`App.jsx`, `nginx.conf`)**:
  - Upgraded the in-page CV modal (`App.jsx`) to embed the actual generated PDF (`<iframe>`) alongside direct Download PDF and Open in Tab actions with updated `Creative (8p)`, `IT (6p)`, and `Full (14p)` indicators.
  - Updated Nginx configuration (`nginx.conf`) with `no-cache, must-revalidate` for `.pdf` routes so visitors always receive fresh CV builds.

---

## [2.1.2] - 2026-11-03

### Added & Enhanced
- **Hierarchical Multi-Cursor Dynamic Canvas Assembly Engine**:
  - Implemented 3-tier autonomous cursor swarm (`KV-Director`, `Arch-Frame`, `Status-Node`, `Type-Bot`, `UI-Craft`, `Comfy-Node`, `Sys-Arch`, and `Aesthetic-UI`) across the Hero stage and all 6 scroll sections.
  - Added 6 specialized directional creation modes (`FRAME_OUTLINE`, `CENTER_SPLIT_PILL`, `TEXT_BASELINE_SWEEP`, `RIGHT_TO_LEFT_DOCK`, `BOTTOM_UP_SHADER`, `MULTI_POINT_STAMP`) and `AESTHETIC_POLISH` (corner-radius curving & Figma-style smart alignment crosshairs).
  - Added cooperative `⏳ AWAIT` dependency handoffs, live typewriter fake-typing bubbles, and real-time progressive DOM/text spawning via directional `clip-path`.
- **Dynamic Per-Reload AI Copy Variations (`dynamicCopy.js`)**:
  - Added 5 curated copy variants per persona (`creative` & `dev`) across all 7 sections plus randomized per-reload session telemetry (`commitHash`, `fluxSeed`, `cfgScale`, `samplerName`).

---

## [2.1.1] - 2026-10-14

### Added & Refined
- **V2 Swiss Architectural Grid PDF System**:
  - Adopted Vignelli / Zurich modular Swiss Grid as the single PDF layout across all export modes.
  - Implemented continuous 33mm vertical index rail with flush horizontal bands (`/01`–`/05`), International Klein Cobalt accents, and gallery alabaster ground.
  - Rewrote Executive Theses across all pages with precise metrics and technical benchmarks.
- **KV-TrimUI Handheld OS & Ecosystem Integration**:
  - Integrated KV-TrimUI 18-application handheld suite into both web portfolio and PDF dossiers.
  - Added coverage for pure Rust 60 FPS `/dev/fb0` framebuffer engine, dual-arch static Musl toolchains (`aarch64` & `armv7l`), and 6 handheld OS distributions.
- **Copy & Branding Cleanup**:
  - Completely purged legacy "Fortune 500", "500+", "Delux Perfume", and "Dossier" terminology across all components, web data files, and PDF outputs.

---

## [2.1.0] - 2026-10-12

### Fixed & Enhanced
- **High-Fidelity Client-Side Multi-Page PDF Download Engine**:
  - Implemented direct PDF generation via `jsPDF` and `html2canvas` pipeline, directly downloading `.pdf` files without relying on browser print dialogs.
  - Automatically isolates and renders all CV pages per active persona: `Khoa_Vo_Security_Architect_CV.pdf` (IT/Security 2p), `Khoa_Vo_Creative_AI_Lead_CV.pdf` (Design 1p), and `Khoa_Vo_Full_Portfolio_CV.pdf` (Master 3p).
  - Unscaled offscreen canvas capture in `onclone` rendering sharp, crisp 2x resolution text and graphics.
- **Print Stylesheet Isolation**:
  - Fixed print isolation in `print.css` to properly hide `.liquid-site-wrapper`, preventing the landing page sections from leaking into the print output.
  - Added dedicated **Print** and **Download PDF** buttons with real-time generation progress feedback.
  - Added deep linking URL support via `?cv=true&mode=it|design|all`.

---

## [2.0.7] - 2026-10-09

### Added & Optimized
- **Liquid Glass Layout & Orange Horse Sticky Gallery**:
  - Implemented editorial scrollytelling landing experience with dynamic dual-persona modes.
  - Interactive sticky card deck with vertical stacking, scroll scrub navigation, and full mobile responsiveness.
- **Docked Rounded Footer & Call-to-Action**:
  - Implemented immersive editorial contact hero with ambient cosmic particle atmosphere and interactive email copy capsule.
  - Docked rounded liquid glass sheet featuring brand monogram emblem, primary action pills (`Download CV`, `Terminal OS`), and multi-column navigation (`Insights`, `Connect`, `Intel`).
- **Kinetic Character Engine Performance Architecture**:
  - Implemented pre-baked offscreen Sprite/Glyph Atlas blitting (`ctx.drawImage`), replacing expensive `ctx.fillText` font rasterization.
  - Precomputed typed array LUTs (`CHAR_INDEX_LUT`, `CONTRAST_LUT`) for instant $O(1)$ contrast and character mapping.
  - Integer Manhattan edge detection and spatial mouse bounding box.
  - Native video rate throttling (24–30 FPS) with `requestVideoFrameCallback` integration.
  - Clamped DPR (1.0 on low-end, 1.25 max) and adaptive self-tuning cell degradation for low-spec devices.
- **Verified Referees & Ecosystem Telemetry**:
  - Added verified client and engineering peer testimonials (Vu Tran - CEO Tam Son Yachting, Dung Bui - Principal Systems Engineer at Nike).
  - Direct integration of verified feedback and reviews from live Synology Package Hub and TrimUI ecosystems.
- **Design & Nomenclature Modernization**:
  - Unified monochrome dark liquid aesthetic with high-contrast editorial typography.
  - Cleaned navigation and removed legacy naming across documentation and metadata.

---

## [2.0.6] - 2026-10-05

### Added
- **Security Consultant & Systems Architect Printable CV (IT Focus)**:
  - Added dedicated 2-page Information Security & Systems Architect CV tailored for Group Security consulting, threat modeling, and secure systems design.
  - Aligned with National Australia Bank (NAB) Security Consultant Grade 3 JD: non-normative flow analysis, STRIDE threat modeling, defensive controls, and compensating controls.
  - Spotlighted cryptographic and forensic controls in `ola` (dynamic watermarking DRM, tamper blanking), `kv-file-pro` (Argon2id, RFC 6238 TOTP, Ed25519 asymmetric licensing, dunce sandboxing), and `kv-trimui` (Musl static toolchain compensating control).
- **Interactive Multi-Mode PDF Preview & Print Engine**:
  - Live 3-way toggle switcher inside the PDF preview modal: `[ 🛡️ IT / Security (2p) ]`, `[ 🎨 Design (1p) ]`, and `[ 📑 Full Portfolio (3p) ]`.
  - Dynamic document naming for browser PDF downloads (`Khoa Vo - Security Consultant & Systems Architect.pdf` / `Khoa Vo - Creative Manager & AI Innovation Lead.pdf`).
  - Contextual `Security CV` vs `Design CV` trigger buttons across Navbar, Hero, Navigation Drawer, and Contact components.

---

## [2.0.0] - 2026-09-14

### Added
- **Docker Containerization**:
  - Multi-stage `Dockerfile` with Node 20 Alpine builder and lightweight Nginx Alpine production server.
  - Production `nginx.conf` with gzip compression, security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`), byte-range support for video scrubbing, and immutable asset caching.
  - Ready-to-use `docker-compose.yml` with automated container healthcheck and port mapping.
  - Docker Hub automated image publishing for `vndangkhoa/kv-cv:latest` and `vndangkhoa/kv-cv:2.0.0`.
- **Scrolly Video Experience**:
  - High-performance `ScrollyVideo.jsx` scrubbing `human_head_turn.mp4` accurately with scroll depth and lerp smoothing.
- **3D WebGL Canvas & Shaders**:
  - Custom Three.js / WebGL shader pipeline (`ScrollHero.jsx`, `UnderwaterScene.jsx`) with realistic water caustics, floating particles, and interactive depth displacement.
- **Direct Client-Side PDF Generator**:
  - Integrated `html2canvas` + `jspdf` pipeline inside `PrintPortfolio.jsx` generating 1-page A4 printable resumes with zero layout shifting or blank-page issues on mobile.
- **Modular Component Architecture**:
  - Modularized entire codebase into dedicated components (`About`, `Contact`, `EasterEgg`, `Experience`, `Hero`, `Navbar`, `NavigationDrawer`, `PrintPortfolio`, `Projects`, `ScrollyVideo`, `Skills`).
  - Reusable UI primitives (`GlassCard`, `Marquee`, `MeshBackground`, `ProgressiveBlur`, `Reveal`, `TabSwitch`, `VNDKLogo`).
- **Dynamic Repository Integration**:
  - Node.js build scraper (`scripts/fetch-forgejo-data.mjs`) pulling repository metadata from GitHub and Forgejo APIs with descriptions and topic highlights.
  - Polling hook (`useForgejoRepos.js`) supporting background synchronization.

### Changed
- Complete visual redesign inspired by the modern **MotionSites.ai** design language — dark luxury glassmorphic surfaces, neon phosphor accents (`#00FF94`), subtle border glows, and typography.
- Enhanced navigation with responsive `NavigationDrawer.jsx` and quick persona switching.
- Prominently spotlighted flagship ecosystem projects: `kv-synology`, `vietc`, `Sys-Arc-Visl`, `kv-netflix`, and `kv-music`.

### Fixed
- Fixed mobile PDF export producing blank documents by implementing a direct canvas rasterization pipeline.
- Resolved race conditions in initial mount and print style stylesheet injection.
- Handled network CORS failures gracefully by utilizing pre-generated static snapshots in `forgejo-repos.json`.

---

## [1.2.0] - 2026-08-01

### Added
- **CRT Terminal Easter Egg**:
  - Retro hacker terminal overlay with simulated boot sequence and shell commands (`help`, `about`, `skills`, `projects`, `clear`, `exit`).
- **Dynamic VNDK Logo**:
  - Letter deconstruction and reconstruction animation tied directly to window scroll coordinates.
- **Optimized 1-Page A4 Resume Layout**:
  - Dedicated print stylesheet and preview modal structured for agency executive and ATS scanning.

### Changed
- Replaced cumbersome browser print dialog triggers with unified preview and download actions.
- Polished responsive grid layouts for tablet and mobile viewports.

---

## [1.1.0] - 2026-04-15

### Added
- Dynamic build-time Forgejo API integration for automated repo catalog generation.
- **AI SEO Optimization**:
  - Machine-readable context in `llms.txt`.
  - JSON-LD structured schema metadata in `index.html`.
  - Optimized crawler permissions in `robots.txt`.
- WordPress REST API hook (`usePortfolioPosts.js`) connecting live creative projects from `portfolio.khoavo.vndns.net`.

### Fixed
- Fixed viewport jitter during window resize in retro desktop layout.

---

## [1.0.0] - 2026-04-10

### Added
- Initial public release of **Khoa.Vo Dual Persona Portfolio**.
- Dual persona switcher: **Creative Manager & Design Leader** vs **Full-Stack Developer & DevOps**.
- Dark & Light mode support with automatic system preference detection and local storage persistence.
- React 18, Vite 6, Tailwind CSS 3, and Framer Motion 12 baseline stack.
- Interactive project showcase with bento grid and filterable categorization.
