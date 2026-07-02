# MISSION DOSSIER — Portfolio PRD
## Kush Yadav · KY-2026 · AI Systems Builder

> This document is the single source of truth for building the portfolio.
> Read every section before writing a single line of code.
> Do not improvise on design decisions. Do not add sections not listed here.
> Do not use placeholder content — all real content is provided.

---

## 0. Project Overview

**What it is:** A single-page portfolio website for Kush Yadav, a 2nd-year CS (AI/ML) student and AI builder. The visual metaphor is a classified mission dossier from a near-future space civilization. The visitor is reading a personnel briefing. Every section is a "chapter" of the dossier.

**Stack:** Single HTML file + vanilla JS + Three.js via CDN. No build tools, no npm, no React. Must open by double-clicking index.html in a browser. This constraint is intentional — it must be portable and submittable as a single file.

**NOVA:** A floating AI guide (anime-style 2D avatar image, bottom-right corner) that speaks short briefings as the user enters each section. Powered by the Anthropic Claude API (claude-sonnet-4-6). She has a professional mission briefing tone — terse, precise, not chatty.

---

## 1. Design System (DO NOT DEVIATE)

### 1.1 Color Palette
```
--black:        #0A0A0A   /* page background */
--deep:         #0F0F0F   /* card backgrounds */
--card:         #141414   /* elevated card surface */
--gold:         #C9A84C   /* primary accent — HUD lines, labels, icons */
--gold-dim:     #7A6030   /* secondary gold — dimmed status indicators */
--cream:        #E8E0C8   /* primary headline text */
--white-soft:   #D0C8B8   /* body text */
--muted:        #5A5445   /* placeholder / disabled text */
--green-online: #4ADE80   /* ONLINE status dot only */
--border:       rgba(201,168,76,0.2)   /* card borders */
--border-hover: rgba(201,168,76,0.6)   /* card hover borders */
```

### 1.2 Typography
Load via Google Fonts CDN:
- **Display / Headlines:** `Bebas Neue` — used for all section titles (ACTIVE OPERATIONS, SYSTEMS STATUS, etc.) and the hero name. All caps, wide tracking.
- **UI / HUD Labels:** `Space Mono` — used for all small monospace labels, status text, coordinates, IDs. ("NAVIGATION SYSTEM: ORBITAL STATUS [ACTIVE]", "STATUS: ACTIVE", etc.)
- **Body / Descriptions:** `Inter` — used for all paragraph text, card descriptions, project summaries.

### 1.3 Type Scale
```
Hero name (KUSH YADAV):     Bebas Neue, 96px, cream, letter-spacing: 0.05em
Section titles:              Bebas Neue, 64px, cream, letter-spacing: 0.08em
Card titles (ARIA, etc.):   Bebas Neue, 36px, cream
HUD labels (small caps):    Space Mono, 11px, gold, letter-spacing: 0.2em, uppercase
Body text:                  Inter, 14px, white-soft, line-height: 1.7
Status tags:                Space Mono, 10px, uppercase
```

### 1.4 Spacing & Layout
- Max content width: 1280px, centered
- Section min-height: 100vh
- Section padding: 80px top/bottom, 60px left/right
- Card border-radius: 4px (sharp, not rounded — military feel)
- Card padding: 24px
- Grid gap: 24px

### 1.5 Borders & HUD Elements
All cards have:
```css
border: 1px solid var(--border);
background: rgba(20, 20, 20, 0.85);
backdrop-filter: blur(12px);
```

HUD corner brackets (decorative, used on section headers):
- 4 corner L-shaped gold lines, 16px × 16px, 1px thick
- Animate in on scroll: scale from 0 to 1 with 200ms ease

---

## 2. Global Behavior

### 2.1 Star Field (Canvas Layer)
- Full-page fixed canvas behind all content, z-index: 0
- Three.js BufferGeometry with 3000 points
- Two layers: 1500 slow-moving (parallax with scroll), 1500 static
- Star sizes: 0.5px to 2px random, white with 40–100% random opacity
- On scroll: foreground stars move at 0.3× scroll speed, background at 0.1×
- Subtle twinkle: random opacity oscillation on ~200 stars, 2s period

### 2.2 Section Backgrounds
Each section has a full-bleed background image:
```
Hero:           dyson-sphere.png        (the black/gold orbital rings render)
About:          starfield-deep.png      (pure dark space, no objects — generate this)
Operations:     mars-city.png           (the terraformed Mars city render)
Systems:        starfield-deep.png      (reuse, no bg image needed, stars carry it)
Quest Board:    mercury-mining.png      (the new gold/dark mining planet render)
Achievements:   solar-farm.png          (the aerial solar panel field render)
Contact:        solar-sail.png          (the solar sail in space render)
```
Background images: `background-size: cover`, `background-position: center`, with a dark overlay:
```css
background-image: linear-gradient(
  to bottom,
  rgba(10,10,10,0.65) 0%,
  rgba(10,10,10,0.80) 50%,
  rgba(10,10,10,0.95) 100%
), url('assets/images/[name].png');
```
This ensures text is always legible while the image is visible.

### 2.3 Scroll Animations (Intersection Observer)
Every section's content starts:
```css
opacity: 0;
transform: translateY(32px);
transition: opacity 0.7s ease, transform 0.7s ease;
```
When section enters viewport (threshold: 0.15), apply:
```css
opacity: 1;
transform: translateY(0);
```
Stagger child elements by 100ms delay increments.

### 2.4 Section Transition Flash
Between sections, when user scrolls past a section boundary:
- A brief white flash overlay (opacity 0 → 0.08 → 0 over 300ms) gives a "warp" feel
- Implemented with a fixed `<div id="warp-flash">` that fires on scroll threshold crossing

### 2.5 Navigation
Fixed top nav bar:
```
[KY-2026]    DOSSIER  OPERATIONS  SYSTEMS  OBJECTIVES  COMMENDATIONS  CONTACT    [ACCESS TERMINAL ↗]
```
- Background: rgba(10,10,10,0.9) with backdrop-blur: 20px
- Height: 56px
- Font: Space Mono, 11px, gold, uppercase
- Active section highlight: gold underline, 1px
- "ACCESS TERMINAL" button: gold border, Space Mono, links to GitHub
- Smooth scroll on click to section anchors
- On mobile: collapses to hamburger, slides in from right

---

## 3. Sections — Detailed Spec

---

### SECTION 01 — HERO

**Background:** dyson-sphere.png

**Layout:** Three-column horizontal
- Left 40%: Text content
- Center 25%: Three.js canvas (Dyson sphere 3D or fallback: the image)
- Right 35%: Kush's cutout photo + HUD card

**Left column content (top to bottom):**
```
[HUD label]   NAVIGATION SYSTEM: ORBITAL STATUS [ACTIVE]
              ─────────────────────────────────────────

[Display]     MISSION
              DOSSIER //
              KUSH
              YADAV

[Subtitle]    SOFTWARE ENGINEER · AI BUILDER · CS AI/ML '27

[Scroll CTA]  ↓ SCROLL TO EXPLORE DOSSIER
```

**Center — 3D Element:**
- Attempt: Load the Dyson sphere GLTF model from Sketchfab if available.
- Fallback (likely needed): Use the dyson-sphere.png as a CSS-animated element.
  - `animation: float 6s ease-in-out infinite` (translateY -10px to +10px)
  - `animation: spin 40s linear infinite` (subtle rotation)
- Do NOT block page load waiting for 3D model. Use image fallback if model doesn't load in 3s.

**Right column content:**
- Kush's cutout PNG (`kush-cutout.png`) — full height of hero
- Add CSS glow effect:
  ```css
  filter: drop-shadow(0 0 20px rgba(201,168,76,0.3))
          drop-shadow(0 0 60px rgba(201,168,76,0.1));
  ```
- Floating HUD card beside/overlapping him:
  ```
  ┌─────────────────────────────┐
  │ PERSONNEL PROFILE           │
  │ ─────────────────────────── │
  │ ID:      KY-2026            │
  │ ROLE:    AI Systems Builder │
  │ STATUS:  ● ACTIVE           │
  │ LOCATION: EARTH ORBIT       │
  └─────────────────────────────┘
  ```
  Card: gold border, Space Mono font, 12px

**3D Assets floating in hero (Three.js):**
- Spaceship model (Enterprise-style GLTF from Sketchfab) — slow drift across upper portion, auto-rotating, very small scale, subtle
- Satellite/drone model — orbits slowly in background
- If GLTF loading fails: skip gracefully, do not show broken elements

**NOVA entrance:** When hero loads, after 2s delay, NOVA slides up from bottom-right and says:
> "NOVA online. Mission archive loaded. Personnel: Kush Yadav. Initiating dossier briefing."

---

### SECTION 02 — DOSSIER (About)

**Background:** starfield-deep.png (or just the star canvas, no extra image)

**Layout:** Two column, 50/50
- Left: Section header + bio text
- Right: Stats grid

**Section header:**
```
// 01 DOSSIER
CLASSIFIED PERSONNEL BRIEF
```

**Left — Bio text (Inter, 14px, white-soft):**
```
Kush Yadav is a second-year Computer Science (AI/ML) student who builds
real things. Not demos. Not tutorials. Autonomous desktop agents, voice
platforms that reach 500M people, AI systems that actually ship.

He uses modern AI tooling to move fast — Copilot, Codex, Replit —
but knows the stack deep enough to go further when it matters.
His work sits at the intersection of agentic AI, automation, and
real-world impact.

Currently exploring: 3D printing, drone systems, and what happens
when software meets physical hardware.
```

**Right — Stats grid (2×2):**
```
┌─────────────────┐  ┌─────────────────┐
│ PROJECTS SHIPPED│  │ HACKATHONS      │
│       3         │  │       2         │
│ OPERATIONAL     │  │ COMPETED        │
└─────────────────┘  └─────────────────┘
┌─────────────────┐  ┌─────────────────┐
│ DUOLINGO STREAK │  │ CHESS RATING    │
│     550+        │  │    1700+        │
│ DAYS (SPANISH)  │  │ RAPID (CHESS.COM│
└─────────────────┘  └─────────────────┘
```
Stats cards: gold number in Bebas Neue 48px, label in Space Mono 10px.

**NOVA says:** "Personnel file: confirmed. Builder. Shipper. Currently plotting expansion into hardware."

---

### SECTION 03 — ACTIVE OPERATIONS (Projects)

**Background:** mars-city.png

**Section header:**
```
// 02 ACTIVE OPERATIONS
CLASSIFIED. REAL-WORLD IMPACT. HUMANITY FIRST.
```
Top-right HUD: `CLEARANCE: LEVEL 7 · ALL SYSTEMS NOMINAL`

**Three project cards in a row:**

**Card structure (each):**
```
┌──────────────────────────────────────────┐
│ [icon]                              ···  │
│                                         │
│ OPERATION                               │
│ [PROJECT NAME in Bebas 36px]            │
│ ──────────────────────────────          │
│ [2-sentence description, Inter 13px]    │
│                                         │
│ STATUS: ACTIVE    PRIORITY: HIGH        │
│ TECH: [comma list of key techs]         │
│                                         │
│ VIEW DOSSIER                        ↗   │
└──────────────────────────────────────────┘
```

**Card 1 — OPERATION ARIA:**
- Icon: robot/agent SVG (draw inline)
- Description: "Autonomous desktop agent with a 3D avatar that fills forms, conducts research, and generates presentations using your own accounts. Browser automation meets persistent AI memory."
- Status: ACTIVE | Priority: HIGH
- Tech: Python, FastAPI, Playwright, AWS Bedrock, React, Three.js, Tauri
- Link: GitHub repo URL

**Card 2 — OPERATION VAANISEVA:**
- Icon: voice/signal SVG
- Description: "Voice-first AI platform for 500M+ Indians excluded from digital services. Dial any phone, speak any language, get answers. No smartphone required."
- Status: SHIPPED | Priority: CRITICAL
- Tech: AWS Lambda, Bedrock, Twilio, Sarvam AI, DynamoDB
- Link: GitHub repo URL

**Card 3 — OPERATION GIKOPROOF:**
- Icon: shield/verify SVG
- Description: "AI-powered skill verification platform. Professors create campaigns, candidates get unique AI-generated challenges. Copy-paste skills don't survive here."
- Status: ACTIVE | Priority: HIGH
- Tech: Next.js, FastAPI, Gemini, Supabase, Vercel
- Link: GitHub repo URL

**Hover effect on cards:**
- Border transitions from `--border` to `--border-hover`
- Subtle background lightens: rgba(201,168,76,0.05)
- "VIEW DOSSIER" text slides right 4px

**NOVA says:** "Three active operations on record. ARIA — OS-level agent. VaaniSeva — digital inclusion at scale. GikoProof — proof of skill, not illusion of it."

---

### SECTION 04 — SYSTEMS STATUS (Tech Stack)

**Background:** Star canvas only (no image, the grid carries it)

**Section header:**
```
// 03 SYSTEMS STATUS
ALL CORE SYSTEMS OPERATIONAL
```
Top-right HUD: `OPERATOR: KUSH YADAV · CLEARANCE: LEVEL 7 · SYSTEMS: 100% OPERATIONAL`

**Tech grid — 4 columns, auto rows:**
Each cell:
```
┌──────────────────────┐
│ [tech icon/logo]     │
│ TECHNOLOGY NAME      │
│ ● ONLINE             │
└──────────────────────┘
```
Font: Space Mono. Status dot: green-online (#4ADE80).

**Boot-up animation:** When section enters viewport, each card "flickers" into existence one by one, 80ms stagger. Flicker = 3 rapid opacity pulses (0 → 1 → 0.3 → 1) before settling.

**Tech list (exact, in this order):**
Row 1: Python · FastAPI · Flask · Node.js
Row 2: React · Three.js · Next.js · Tailwind CSS
Row 3: PostgreSQL · MySQL · MongoDB · Supabase
Row 4: AWS Lambda · AWS Bedrock · DynamoDB · S3
Row 5: Playwright · ChromaDB · Twilio · Docker
Row 6: Git · GitHub Copilot · Replit · Gemini API

**Do NOT add:** TypeScript, Redis, Pandas, NumPy, LangChain, Scikit-learn — Kush hasn't listed these as his stack.

**NOVA says:** "Systems check complete. 24 modules operational. AI integrations, cloud infrastructure, browser automation — all nominal."

---

### SECTION 05 — MISSION OBJECTIVES (Quest Board)

**Background:** mercury-mining.png

**Section header:**
```
// 04 MISSION OBJECTIVES
ACTIVE GOALS · YEAR 2026
```

**Concept:** A classified mission objectives board. Goals displayed as mission cards with status stamps. User can check off completed goals — state persists in localStorage. User can also add new goals via an inline input.

**Layout:** Masonry-style card grid, 3 columns

**Initial goal cards (hardcoded defaults, loaded from localStorage if exists):**

```
[IN PROGRESS]  Learn 3D printing — design and print first functional part
[IN PROGRESS]  Build and fly first drone — from kit to autonomous hover
[IN PROGRESS]  Reach conversational Spanish — 550+ day streak, keep going
[IN PROGRESS]  Ship ARIA v2 with voice wake word dongle
[LOCKED]       Build hardware IoT project — sensors + edge AI
[LOCKED]       Contribute to open source AI project (meaningful PR)
[LOCKED]       Get first freelance/contract project
[LOCKED]       Build something with a Raspberry Pi
```

**Card status stamps:**
- `COMPLETED` — gold filled stamp, line-through on title
- `IN PROGRESS` — gold outline, pulsing dot
- `LOCKED` — muted border, 🔒 icon, dimmed text

**Interactivity:**
- Click any card → cycles status: LOCKED → IN PROGRESS → COMPLETED → LOCKED
- "ADD OBJECTIVE" button at bottom → inline input appears → press Enter to add new card (starts as IN PROGRESS)
- All state saved to localStorage key: `ky-quest-board`
- Load from localStorage on page init, fall back to defaults if empty

**Card structure:**
```
┌─────────────────────────────────┐
│ [STATUS STAMP]                  │
│                                 │
│ [Goal title, Inter 14px bold]   │
│ [1-line description, 12px muted]│
│                                 │
│ [Click to update status]        │
└─────────────────────────────────┘
```

**NOVA says:** "Mission objectives loaded. 4 active. 4 locked. The queue expands as the operator does."

---

### SECTION 06 — COMMENDATIONS (Achievements)

**Background:** solar-farm.png

**Section header:**
```
// 05 COMMENDATIONS
VERIFIED FIELD CITATIONS
```
Top-right: `SECURE FEED: ENCRYPTED · TRANSMISSIONS: 3`

**Three achievement cards, horizontal row:**

**Card 1:**
```
TRANSMISSION // 001         [DATE: 2026]
──────────────────────────────────────
YANTRIKA: THE RPA PRE-HACKATHON 2026

🥈 RUNNER-UP

Theme: Showcase Your Innovation Through Automation
Issued by: Acropolis Institute of Technology & Research
Recognized for contribution to RPA and emerging technology.

[VERIFIED ✓]
```

**Card 2:**
```
TRANSMISSION // 002         [DATE: 03/06/2026]
──────────────────────────────────────
AI FOR BHARAT HACKATHON 2026

✅ PROTOTYPE ROUND — SELECTED & SHIPPED

Powered by AWS & Hack2skill. Successfully built and shipped
VaaniSeva — a qualified prototype using generative AI on AWS
to solve real-world challenges for India.
Certificate ID: 2026H2S04AIFB-P03690

[VERIFIED ✓]
```

**Card 3:**
```
TRANSMISSION // 003         [DATE: 2026]
──────────────────────────────────────
FLUXUS — IIT INDORE

📜 TECHNICAL WORKSHOP CERTIFICATION

AI & Machine Learning workshop organized by FLUXUS,
the technical club of IIT Indore. Attended and certified.

[VERIFIED ✓]
```

**NOVA says:** "Three verified commendations on record. Runner-up. National selection. IIT certification. Field performance: exceeds baseline."

---

### SECTION 07 — ESTABLISH COMMUNICATION (Contact)

**Background:** solar-sail.png

**Section header:**
```
// 06 ESTABLISH COMMUNICATION
OPEN A SECURE CHANNEL
```
Subtext: "Have a mission idea, collaboration proposal, or just want to connect? Drop a signal."

**Layout:** Two column
- Left: Contact info + socials
- Right: Message form

**Left column:**
```
RESPONSE TIME: 24–48 HRS

EMAIL
[email address]

GITHUB
github.com/[username]

LINKEDIN
linkedin.com/in/[username]

LOCATION
Indore, Madhya Pradesh, India
```
Each as a HUD-style row with gold icon and Space Mono label.

**Right column — Form:**
```
┌──────────────────────────────────────┐
│ NAME                                 │
│ [input: Your name]                   │
│                                      │
│ EMAIL                                │
│ [input: your@email.com]              │
│                                      │
│ MISSION TYPE                         │
│ [select: Collaboration / Project /   │
│          Just saying hi / Other]     │
│                                      │
│ MESSAGE                              │
│ [textarea: Type your message...]     │
│                                      │
│ [TRANSMIT MESSAGE ↗]                 │
└──────────────────────────────────────┘
```
Form inputs: dark background, gold border on focus, Space Mono labels, Inter input text.
Submit button: gold background, black text, Bebas Neue.
On submit: show "TRANSMISSION SENT. SIGNAL RECEIVED." confirmation message (no actual backend needed — mailto: link or just UI confirmation).

**Bottom of page:**
```
© 2026 KUSH YADAV — ALL SYSTEMS RESERVED
CLASSIFIED PORTFOLIO · KY-2026 · ████████
```

**NOVA says:** "Channel open. Transmission window active. I'll make sure he gets your message."

---

## 4. NOVA — AI Guide Implementation

### 4.1 Visual
- Fixed position: bottom-right, 24px from edges
- Image: an anime-style AI assistant avatar (provide `nova-avatar.png`)
- Size: 120px × 160px
- Above the avatar: a speech bubble card
  ```
  ┌────────────────────────────────────┐
  │ NOVA // AI GUIDE                   │
  │ ─────────────────────────────────  │
  │ [message text, Space Mono 11px]    │
  │                                    │
  │ [Ask NOVA ▸]                       │
  └────────────────────────────────────┘
  ```
- Bubble width: 280px
- Bubble animates in: slide up + fade in (300ms)

### 4.2 Automatic Section Briefings
On Intersection Observer trigger for each section, NOVA displays the pre-written briefing line (listed in each section spec above). These are hardcoded strings — no API call needed for these. Rotate through them as user scrolls.

### 4.3 "Ask NOVA" Interactive Mode
When user clicks "Ask NOVA ▸":
- Speech bubble expands to show a text input
- User types a question
- Call Anthropic API: `POST https://api.anthropic.com/v1/messages`
  ```javascript
  {
    model: "claude-sonnet-4-6",
    max_tokens: 150,
    system: `You are NOVA, an AI guide for Kush Yadav's portfolio website.
    You speak in terse, professional mission-briefing style. Short sentences.
    Military/space operations tone. Never more than 3 sentences per response.
    
    Facts about Kush:
    - 2nd year CS (AI/ML) student, Acropolis Institute, Indore
    - Builds: ARIA (desktop AI agent), VaaniSeva (voice AI for India), GikoProof (skill verification)
    - Stack: Python, FastAPI, React, Three.js, AWS Bedrock, Playwright, Node.js
    - Runner-up YANTRIKA hackathon 2026, selected AI for Bharat hackathon 2026
    - Goals: 3D printing, drones, hardware
    - Chess: 1700+ rapid. Spanish: 550+ day Duolingo streak.
    - Looking for: collaborations, internships, interesting problems`,
    messages: [{ role: "user", content: userQuestion }]
  }
  ```
- Display response in bubble
- Add a "×" to close back to default state
- Rate limit: disable input for 3s after each response to avoid spam

### 4.4 API Key Handling
- Add a small gear icon (⚙) next to NOVA
- On click: prompt for Anthropic API key, store in sessionStorage
- If no key: "Ask NOVA" button is hidden, only auto-briefings work
- Show notice: "Add API key to enable interactive mode"
- Never hardcode API key in source

---

## 5. Asset List

### 5.1 Images You Already Have ✅
All images go in `/assets/images/`

| Filename | Source | Status |
|---|---|---|
| `dyson-sphere.png` | Your render (black/gold orbital rings) | ✅ Ready |
| `mars-city.png` | ChatGPT generated (terraformed Mars city) | ✅ Ready |
| `mercury-mining.png` | ChatGPT generated (gold mining + Dyson sphere) | ✅ Ready |
| `solar-farm.png` | Your render (aerial solar panel field) | ✅ Ready |
| `solar-sail.png` | Your render (solar sail in space) | ✅ Ready |
| `kush-cutout.png` | Your photo with transparent background | ✅ Ready |

### 5.2 Images Still Needed — Generate These

**1. `starfield-deep.png`**
Use as About section background and Systems background.
```
Pure deep space. No planets, no ships, no objects. 
Extremely dark near-black background (#080808). 
Thousands of stars of varying sizes and brightness. 
A faint horizontal nebula band in deep blue-grey stretching 
across the middle third. Very subtle. Cinematic. 
Aspect ratio 16:9. No text, no UI.
```

**2. `nova-avatar.png`**
The NOVA guide character.
```
Anime-style AI assistant girl. Short silver-white hair. 
Wearing a dark navy/black uniform with gold trim details. 
Small gold earpiece/HUD visor. Expression: calm, professional, 
slightly serious. Facing forward, cropped at waist. 
Transparent or white background (will be cut out). 
Style: clean anime illustration, not hyperrealistic. 
Think: Hoshino Ai meets a space operations officer.
```

### 5.3 3D Models — Source from Sketchfab (Free)
Place downloaded GLTF/GLB files in `/assets/models/`

**Search these on sketchfab.com — filter: Free, downloadable:**

| Filename | What to search | Usage |
|---|---|---|
| `spaceship.glb` | "USS Enterprise NCC-1701 free" or "sci-fi spacecraft" | Hero background drift |
| `satellite.glb` | "satellite solar panels free" or "space station module" | Hero/Skills orbit |

**Important:** Use only CC0 or CC-BY licensed models. Credit in page footer if CC-BY.

**Three.js loading code pattern:**
```javascript
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const loader = new GLTFLoader();
loader.load('assets/models/spaceship.glb', 
  (gltf) => { scene.add(gltf.scene); },
  undefined,
  (error) => { console.log('Model failed, skipping'); } // graceful fail
);
```

### 5.4 Fonts (Google Fonts CDN)
```html
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
```

---

## 6. File Structure

```
portfolio/
├── index.html              ← Everything lives here (HTML + CSS + JS)
├── assets/
│   ├── images/
│   │   ├── dyson-sphere.png
│   │   ├── mars-city.png
│   │   ├── mercury-mining.png
│   │   ├── solar-farm.png
│   │   ├── solar-sail.png
│   │   ├── starfield-deep.png
│   │   ├── kush-cutout.png
│   │   └── nova-avatar.png
│   └── models/
│       ├── spaceship.glb
│       └── satellite.glb
└── PORTFOLIO_PRD.md        ← This file
```

Single file constraint: all CSS goes in `<style>` in `<head>`, all JS goes in `<script>` at end of `<body>`. No external JS files.

---

## 7. CDN Dependencies (in order, in `<head>`)

```html
<!-- Fonts -->
<link href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">

<!-- Three.js -->
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.165.0/examples/jsm/"
  }
}
</script>
```

All JS inside `<script type="module">`.

---

## 8. Build Order for the Agent

Build in this exact sequence. Do not jump ahead. Each phase must work before starting next.

### Phase 1 — Shell & Design System (30 min)
- [ ] HTML structure: all 7 section divs with IDs
- [ ] CSS variables (full design system from Section 1)
- [ ] Google Fonts loaded
- [ ] Global resets, body background (#0A0A0A)
- [ ] Fixed nav bar with smooth scroll
- [ ] Warp flash div
- **Test:** Page loads, nav works, sections exist, fonts render correctly

### Phase 2 — Star Field Canvas (20 min)
- [ ] Three.js star field (3000 points, two-speed parallax)
- [ ] Twinkle animation on subset of stars
- [ ] Scroll-based parallax working
- **Test:** Stars visible behind all sections, parallax on scroll

### Phase 3 — Hero Section (40 min)
- [ ] Three-column layout
- [ ] All text content with correct fonts/sizes
- [ ] Kush cutout PNG with gold glow filter
- [ ] HUD Personnel Profile card
- [ ] Dyson sphere image with float animation
- [ ] HUD corner bracket decorations on section header
- [ ] GLTF model loading (spaceship + satellite) with graceful fallback
- **Test:** Hero looks like the reference mockup. Photo has glow. Sphere floats.

### Phase 4 — Section Scroll Animations (20 min)
- [ ] Intersection Observer on all sections
- [ ] Fade-up animation for section content
- [ ] Stagger delays on children
- [ ] Warp flash on section boundary crossing
- **Test:** Each section animates in cleanly on scroll

### Phase 5 — Operations Section (30 min)
- [ ] Three cards with all content from spec
- [ ] Icons (SVG inline)
- [ ] Hover effects
- [ ] Background image with overlay
- **Test:** Cards readable against Mars background, hover works

### Phase 6 — Systems Status Section (30 min)
- [ ] 4-column tech grid, all 24 items
- [ ] Boot-up flicker animation on scroll entry
- [ ] Correct icons (use SVG or emoji fallbacks)
- **Test:** All 24 techs visible, flicker on first viewport entry

### Phase 7 — Quest Board Section (40 min)
- [ ] 3-column masonry card grid
- [ ] All 8 default goals loaded
- [ ] Status click cycling: LOCKED → IN PROGRESS → COMPLETED
- [ ] localStorage persistence (key: `ky-quest-board`)
- [ ] "ADD OBJECTIVE" input + card creation
- [ ] Status stamp visual styles (filled/outline/dim)
- **Test:** Check off a goal, refresh — state persists

### Phase 8 — Commendations Section (20 min)
- [ ] Three transmission cards with all content
- [ ] VERIFIED checkmark badge
- [ ] Background (solar-farm.png)

### Phase 9 — Contact Section (20 min)
- [ ] Two-column layout
- [ ] Contact info list with gold icons
- [ ] Form with all fields
- [ ] Form submission → show confirmation message (no backend)
- [ ] Footer text

### Phase 10 — NOVA Guide (40 min)
- [ ] Fixed bottom-right avatar + speech bubble
- [ ] Pre-written briefings triggered by section Intersection Observer
- [ ] Slide-up animation
- [ ] Gear icon → API key prompt → sessionStorage
- [ ] "Ask NOVA" expand to input
- [ ] Claude API call with system prompt from spec
- [ ] Response display + 3s cooldown
- **Test:** Auto-briefings fire on scroll. Interactive mode works with API key.

### Phase 11 — Polish & Mobile (30 min)
- [ ] Mobile nav (hamburger)
- [ ] Responsive breakpoints for all sections
- [ ] Reduce motion: `@media (prefers-reduced-motion)` — disable parallax and transitions
- [ ] Test in Chrome, Firefox, Safari
- [ ] Check all background images load
- [ ] Check fonts render on Windows/Mac
- **Test:** Works on 375px mobile width

---

## 9. Critical Rules — Agent Must Follow

1. **No placeholder content.** Every piece of text in this document is the final text. Use it exactly.
2. **No extra sections.** Do not add a "testimonials" section, a "timeline" section, or anything not in this PRD.
3. **No color deviation.** Do not use purple, cyan, blue, or red. Only the palette in Section 1.1.
4. **No rounded cards.** border-radius: 4px maximum. These are mission briefing cards, not bubbly UI components.
5. **No stock photo backgrounds.** Only the provided renders and the starfield.
6. **Fonts are sacred.** Bebas Neue for display. Space Mono for HUD. Inter for body. No substitutions.
7. **GLTF models must fail gracefully.** If a model doesn't load, the page must still look correct. Never show a broken canvas.
8. **The API key must never be hardcoded.** NOVA's interactive mode is opt-in via user-entered key.
9. **localStorage for Quest Board only.** Do not use localStorage for anything else.
10. **Single file output.** Final deliverable is one `index.html` + the `/assets/` folder. No build step required.

---

## 10. Real Content Reference

**Kush's actual contact info to fill in:**
- Email: [ADD BEFORE SHIPPING]
- GitHub: [ADD BEFORE SHIPPING]
- LinkedIn: [ADD BEFORE SHIPPING]

**Project GitHub links:** [ADD BEFORE SHIPPING]

**Do not publish with placeholder links. Fill these before deploying.**

---

*PRD Version: 1.0 · Created: July 2026 · Status: READY FOR BUILD*
*CLASSIFIED // KY-2026 // MISSION DOSSIER PORTFOLIO*
