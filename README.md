# मायनस ०.२५ — महाराष्ट्र लोकसेवा आयोग २०२६ (MPSC Prelims & Mains Arena)

A full-stack **MPSC 2026 Prelims & Mains Preparation Platform** built with **React, Vite, TypeScript, Tailwind CSS, ThreeUI (`@designcodeio/threeui`), Color Hunt Editorial Palettes**, and a **Node.js + Express + SQLite (`node:sqlite`)** backend powered by the official **`@google/genai`** SDK.

---

## Features

1. **Strict 2-User Whitelist + OTP Authentication**
   - Restricted to registered Indian `+91` numbers (`+91 7350170707` and `+91 8767839834`), rejecting unauthorized numbers with HTTP `403 Forbidden` (bilingual error).
   - `bcryptjs` password hashing, 6-digit OTP verification (5-minute expiry stored in SQLite), modular `IOtpProvider`, and HTTP-only JWT cookie sessions.

2. **Anti-Cheat: Unique Question Sets Per User**
   - User-scoped caching `(user_id, track_id, test_number, question_count)` in SQLite.
   - Cross-user question exclusion before Gemini generation (`temperature: 0.85`, user-specific `seed`) plus seeded randomization of question order and `A/B/C/D` options per user.

3. **Editorial Color Hunt Palette + ThreeUI WebGL Backdrop & Tactile Controls**
   - **Light Mode (Warm Exam-Paper & Ink):** `#F9F5EB` paper, `#FFFFFF` hairline cards (`#E4DCCF`), `#002B5B` deep navy ink, `#EA5455` crimson red `-0.25` highlight.
   - **Dark Mode (Vintage Charcoal & Terracotta):** `#161616` background, `#222222` surface (`#333333` borders), `#ECDBBA` parchment text, `#C84B31` terracotta accent, `#346751` forest green highlights.
   - Live ThreeUI `PortalFieldCollection` (`variant="cloud-field"`) backdrop paired with tactile Keycap, Tideform Outline, and Molded Rocker UI controls.
   - **Anek Devanagari Medium** (`font-weight: 500; line-height: 1.7`) for all Marathi text alongside `Space Grotesk`, `Plus Jakarta Sans`, and `JetBrains Mono`.

4. **Official MPSC 2026 Examination Schemes & 10-Level Progressive Mock Series**
   - **A. MPSC Prelims:**
     - **MPSC Group C Combined** (`+1.00 / -0.25`, 60 mins, 100 Qs, Pass `>= 40%`)
     - **MPSC Group B Combined** (`+1.00 / -0.25`, 60 mins, 100 Qs, Pass `>= 40%`)
     - **MPSC Rajya Seva (GS Paper 1)** (`+2.00 / -0.50`, 120 mins, 100 Qs, Pass `>= 40%`)
   - **B. MPSC Mains (All Posts & 10 Tests Openly Browsable; Start Button Locked Until Prelims Mock 1 `>= 40%`):**
     - **Group C Mains (20 May 2026 Scheme — 400 Marks, `+2.00 / -0.50`, 60m per paper):** Gram Mahasul Adhikari / Talathi (MPSC 2026), Clerk-Typist & Bailiff, Tax Assistant, Excise SI & Industry Inspector, Technical Assistant, and AMVI & Technical Services (**AMVI: 150 Qs, 300 Marks, 90 mins, `+2.00 / -0.50`**; plus Civil / Mech-Elec / Agri / Forest). Paper 1 = 50 Marathi (12th Std) + 50 English (Degree Std); Paper 2 = 100 GS & Intelligence Test.
     - **Group B Mains (400 Marks, `+2.00 / -0.50`, 60m per paper):** PSI (`+100 Physical & 40 Interview`), STI (`Economy/GST`), ASO (`Polity/Admin`), and Sub-Registrar (`Acts/Governance`).
     - **MPSC Rajya Seva Mains (2026 Descriptive — 9 Papers):** Qualifying Marathi (300) & English (300) (25% req.) + Merit (1,750 + 275 Interview = 2,025 Total: Essay, GS I–IV, Optional Papers 1 & 2) with **AI Rubric Evaluator** and bilingual Model Topper Answers.

5. **Gemini AI PYQ Research & Exact Fractional Scoring Engine**
   - Blueprints in [`backend/data/mpsc_pyq_weightage_blueprint.json`](backend/data/mpsc_pyq_weightage_blueprint.json) and [`backend/data/mpsc_mains_talathi_technical_blueprint.json`](backend/data/mpsc_mains_talathi_technical_blueprint.json).
   - Subject-by-subject parallel generation with `@google/genai` (`gemini-4-hydrogen`), `responseMimeType: "application/json"`, and Google Search grounding.
   - Exact decimal fraction scoring retained (`.25 / .50 / .75`, zero integer rounding), configurable test length (`25`, `50`, `100`, plus `150` for AMVI).

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```

2. **Environment variables:**
   Configure `.env` (see `.env.example`):
   ```env
   PORT=5000
   JWT_SECRET=your_secret_here
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   GEMINI_API_KEY=
   ```

3. **Run unit tests (Marking Engine + Whitelist + Anti-Cheat):**
   ```bash
   npm test
   ```

4. **Start Backend & Frontend:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173` (or next free port)
   - Backend API: `http://localhost:5000`

5. **Production build:**
   ```bash
   npm run build
   ```
