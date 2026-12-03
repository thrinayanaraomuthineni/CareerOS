# CareerOS — Your Future, Engineered.

## Problem Vertical
**Education Technology (EdTech) & Student Career Guidance** — supporting learners from **Class 9–10** through **Class 11–12**, **Undergraduate College**, and **Early Career Graduates** across all academic streams.

## Problem Solved
Most students struggle to explore careers clearly:
- Existing career sites are either overwhelmingly cluttered walls of jargon or narrowly focused only on software/IT jobs.
- Class 10 and Class 11–12 students often receive rigid, intimidating timelines ("33 weeks", "15 hours/week") instead of clear explanations of what a career actually involves and which subjects keep doors open.
- Turning career curiosity into real action — skills, practical projects, interview practice, a clean first resume, and verified student opportunities — is fragmented across disconnected websites.

**CareerOS** brings career discovery, an interactive Career Constellation, a practical 5-stage self-paced roadmap, multi-stream learning resources, beginner project tracking, verified opportunity discovery, an AI Career Assistant, an AI Interview Practice Studio, and an ATS-friendly PDF resume builder into one connected workspace.

---

## Approach & Decision Logic
1. **Multi-Stream Fairness by Design**: The Career Discovery Engine scores **60 structured careers across 8 broad categories and 15 domains** (`Science & Research`, `Medicine & Healthcare`, `Commerce & Finance`, `Arts, Humanities & Law`, `Design & Creative`, `Core Engineering`, `Technology & CS`, and `Media & Skill Careers`) with balanced deterministic scoring (Skill Alignment 35%, Interest Alignment 25%, Academic Alignment 15%, Career Goal 15%, Learning Pace 10%) and zero default tech bias.
2. **Education-Stage Adaptation**: Guidance adapts cleanly across `Class 9–10`, `Class 11–12`, `College`, and `Graduate` levels — framing suggestions as open possibilities rather than fixed destiny.
3. **Interactive Career Constellation & Progressive Disclosure**:
   - **Discover** features an **Interactive Career Constellation** (8 celestial category hubs with orbiting career planets and specialisations) alongside filtered browsing, side-by-side comparison of up to 3 careers, and a plain-language Career Detail view.
   - **Roadmap** generates a personalized **5-stage self-paced plan** (`Understand the career` → `Learn the basics` → `Practise important skills` → `Complete a practical project` → `Explore the next opportunity`) with expandable resource drawers, automatic per-career progress archiving, and zero arbitrary week demands.
   - **Learn & Build** connect skill gap transfers directly from Discover into tracked learning activities on genuine public platforms and career-matched beginner projects with a Portfolio Showcase.
   - **Career Launchpad** combines verified public opportunity portals across 5 categories (`Internships`, `Scholarships`, `Competitions`, `Student Programs`, `Entry-Level Jobs`), personal application tracking, an **ATS PDF Resume Builder** (`Classic`, `Modern`, and `Minimal` templates), an **AI Interview Practice Studio**, and an **AI Career Assistant**.
4. **Honesty & Grounding**:
   - Never fabricates job vacancies, salaries, deadlines, or fake resume entries.
   - Clearly labels third-party public learning platforms and opportunity portals.
   - When `GEMINI_API_KEY` is not configured on the server, the Career Assistant transparently reports that live AI is unavailable and offers an explicit user-triggered **Built-in Career Guide** option.

---

## How It Works
1. **Sign Up & Profile (Optional Onboarding)**: Create a private student account protected with `scrypt` password hashing, then optionally add your school/college, class or degree, interests, and existing skills.
2. **Discover & Career Constellation**: Explore the 8 category hubs and 60 careers across 15 domains visually or via search/filters, compare up to 3 careers side by side, and choose a primary career goal.
3. **Roadmap**: Follow your personalized 5-stage roadmap at your own pace and check off milestones and tasks.
4. **Learn**: Track skills you know and practice career-specific skills using genuine public learning platforms (Khan Academy, OpenStax, MIT OCW, NPTEL, CrashCourse, Tinkercad, Figma Learn, Purdue OWL, OpenWHO, freeCodeCamp, Kaggle Learn, etc.).
5. **Build**: Start career-matched beginner projects (science reports, business case studies, design kits, models, writing portfolios, or apps) and feature finished work in your Portfolio Showcase.
6. **Career Launchpad**:
   - Browse verified public opportunity platforms by category and track your own applications.
   - Build a clean, ATS-friendly **PDF Resume** in 3 steps (`Import from My Profile` → choose **Classic**, **Modern**, or **Minimal** template & reorder sections → Save & Download PDF).
   - Practice role-specific questions with the **AI Interview Practice Studio** (multiple-choice and open-ended prompts with structured feedback).
   - Ask the context-aware **AI Career Assistant** anytime from the global drawer or Launchpad.

---

## Architecture & Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, jsPDF (client-side vector ATS-friendly PDF generation).
- **Backend**: Express + TypeScript (`server.ts`) serving both the REST API and compiled production static assets (`dist/`) on Cloud Run (`PORT`, `0.0.0.0`, `/api/health`).
- **Authentication**: Multi-user email/password authentication using Node `crypto.scrypt` with per-user salts, `timingSafeEqual` verification, SHA-256 hashed session tokens, `HttpOnly` session cookies + in-memory Bearer token headers, and same-origin CSRF checks.
- **Persistence**: **Google Cloud Firestore** (`@google-cloud/firestore`) authenticated via **Google Cloud Application Default Credentials (ADC)** — storing accounts, atomic email uniqueness indexes, sessions, avatars, and isolated per-user workspaces across restarts, redeployments, and multiple Cloud Run instances. (Local development supports an optional local filesystem adapter when running outside Cloud Run without Firestore configured.)
- **AI Services**: Server-side `@google/genai` integration powering `/api/ai/assistant`, `/api/ai/interview/question`, and `/api/ai/interview/feedback` (API key kept strictly on the server via `GEMINI_API_KEY`).
- **Testing**: Node built-in test runner (`node:test`) via `tsx`, covering multi-stream fairness, roadmap generation, constellation layout, resume logic, interview parsing, Firestore/auth persistence, and production static asset serving.

---

## Assumptions & Limitations
- Career market context and progression paths use a curated reference dataset of 60 careers across 8 broad categories and 15 domains rather than live labor market scraping.
- Opportunity links direct students to genuine public platforms (such as Internshala, LinkedIn, The Forage, National Scholarship Portal, Unstop, Society for Science, GitHub Student Pack, and Indeed) rather than displaying invented individual job openings.
- Live AI chat and Interview Practice Studio require a server-side `GEMINI_API_KEY`; without it, all core workflows, deterministic scoring, roadmap generation, resume PDF export, and the Built-in Career Guide continue to work reliably.

---

## Local Setup & Verification
1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: Copy `.env.example` to `.env` and configure `GEMINI_API_KEY` (for live AI features) and Google Cloud Firestore ADC settings (`FIRESTORE_PROJECT_ID` / `GOOGLE_CLOUD_PROJECT`) if connecting to Firestore locally.
3. Start the full-stack development server (port `3000`):
   ```bash
   npm run dev
   ```
4. Build the production frontend bundle (`dist/`):
   ```bash
   npm run build
   ```
5. Run all automated domain and server tests:
   ```bash
   npm test
   ```
   > **Note:** On a fresh checkout (or after `npm run clean`), run `npm run build` before `npm test` because the static-serving tests in `src/server/staticServing.test.ts` verify the compiled `dist/index.html` and generated `dist/assets/*` files.
6. Run TypeScript type-checking:
   ```bash
   npm run lint
   ```

## Cloud Run Deployment
- **Build step**: `npm run build` (also configured as `gcp-build` in `package.json`) compiles the Vite frontend into `dist/`.
- **Start step**: `npm start` launches `server.ts`, listening on `process.env.PORT` (default `3000`) bound to `0.0.0.0`, serving `dist/` static assets with real `404` responses for missing `/assets/*`, exposing `/api/health`, and persisting user accounts, sessions, and workspaces in Google Cloud Firestore via ADC.
