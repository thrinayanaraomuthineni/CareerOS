# CareerOS — Your Career, Engineered

## Problem Vertical
**Education Technology (EdTech) & Student Career Guidance** — supporting learners from **Class 9–10** through **Class 11–12**, **Undergraduate College**, and **Early Career Graduates** across all academic streams.

## Problem Solved
Most students struggle to explore careers clearly:
- Existing career sites are either overwhelmingly cluttered walls of jargon or narrowly focused only on software/IT jobs.
- Class 10 and Class 11–12 students often receive rigid, intimidating timelines ("33 weeks", "15 hours/week") instead of clear explanations of what a career actually involves and which subjects keep doors open.
- Turning career curiosity into real action — skills, practical projects, a clean first resume, and verified student opportunities — is fragmented across disconnected websites.

**CareerOS** brings career discovery, a practical self-paced roadmap, multi-stream learning resources, beginner project tracking, verified opportunity discovery, and an automatic PDF resume builder into one calm, connected workspace.

---

## Approach & Decision Logic
1. **Multi-Stream Fairness by Design**: The Career Discovery Engine scores **59 structured careers across 8 broad areas** (`Science & Research`, `Medicine & Healthcare`, `Commerce & Finance`, `Arts, Humanities & Law`, `Design & Creative`, `Core Engineering`, `Technology & CS`, and `Media & Skill Careers`) with balanced deterministic scoring (Skill Alignment 35%, Interest Alignment 25%, Academic Alignment 15%, Career Goal 15%, Learning Pace 10%) and zero default tech bias.
2. **Education-Stage Adaptation**: Guidance adapts cleanly across `Class 9–10`, `Class 11–12`, `College`, and `Graduate` levels — framing suggestions as open possibilities rather than fixed destiny.
3. **Progressive Disclosure**:
   - **Discover** starts with 8 clean Career Area cards (with sub-area filters for Core Engineering and Technology) before showing a manageable list of careers and a plain-language Career Detail view with clickable related careers.
   - **Roadmap** generates a practical 5-stage self-paced plan (`Understand the career` → `Learn the basics` → `Practise important skills` → `Complete a practical project` → `Explore the next opportunity`) with expandable resource drawers and zero arbitrary week demands.
   - **Career Launchpad** organizes opportunities into 5 categories (`Internships`, `Scholarships`, `Competitions`, `Student Programs`, `Entry-Level Jobs`) pointing strictly to genuine public platforms alongside a 3-step Automatic Resume Builder.
4. **Honesty & Grounding**:
   - Never fabricates job vacancies, salaries, deadlines, or fake resume entries.
   - Clearly labels third-party public learning platforms and opportunity portals.
   - When `GEMINI_API_KEY` is not configured on the server, the Career Assistant transparently reports that live AI is unavailable and offers an explicit user-triggered **Built-in Career Guide** option.

---

## How It Works
1. **Complete Profile (Optional)**: Share your school/college, class or degree, interests, and skills you already have.
2. **Discover**: Pick one of 8 broad career areas (or search directly), inspect what the career involves in plain language, compare up to 3 careers side by side, and select a career goal.
3. **Roadmap**: Follow your personalized 5-stage roadmap at your own pace and check off tasks.
4. **Learn**: Track skills you know and practice career-specific skills using genuine public learning platforms (Khan Academy, OpenStax, MIT OCW, NPTEL, CrashCourse, Tinkercad, Figma Learn, Purdue OWL, OpenWHO, freeCodeCamp, Kaggle Learn, etc.).
5. **Build**: Start career-matched beginner projects (science reports, business case studies, design kits, models, writing portfolios, or apps) and feature finished projects in your Portfolio Showcase.
6. **Career Launchpad**:
   - Browse verified public opportunity platforms by category and track your own applications.
   - Build a clean, ATS-friendly **PDF Resume** in 3 steps (`Import from My Profile` → choose Classic / Modern / Minimal template & reorder sections → Save & Download PDF).
   - Ask the context-aware Career Assistant anytime.

---

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, jsPDF (client-side vector ATS-friendly PDF generation)
- **Backend**: Express + TypeScript (`server.ts`) with persistent local workspace storage (`.careeros-data/workspace.json`) and server-side `@google/genai` integration (`/api/ai/assistant`)
- **Testing**: Node built-in test runner (`node:test`) covering multi-stream fairness, roadmap generation, and resume builder logic

---

## Assumptions & Limitations
- Career market context and progression paths use a curated reference dataset rather than live labor market scraping.
- Opportunity links direct students to genuine public platforms (such as Internshala, LinkedIn, The Forage, National Scholarship Portal, Unstop, Society for Science, GitHub Student Pack, and Indeed) rather than displaying invented individual job openings.
- Live AI chat requires a server-side `GEMINI_API_KEY`; without it, all core workflows, deterministic scoring, roadmap generation, resume PDF export, and the Built-in Career Guide continue to work reliably.
- Local development persistence stores workspace state in `.careeros-data/workspace.json` with automatic browser `localStorage` fallback.

---

## Local Setup Instructions
1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: Copy `.env.example` to `.env` and add your server-side `GEMINI_API_KEY` if you want live Gemini AI responses in the Career Assistant.
3. Start the full-stack development server (port 3000):
   ```bash
   npm run dev
   ```
4. Run unit tests:
   ```bash
   npx tsx --test src/domain/*.test.ts
   ```
5. Build for production:
   ```bash
   npm run build
   ```
