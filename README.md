# Mindful Memo Orbit

Build a mobile-first, zero-key-compliant web application called "Arhata - OS" (Voice Reflection & Mindful Life Operating System) using TanStack Start (React 19), Tailwind CSS, and shadcn/ui.
 
The app transforms unstructured, multi-topic voice memos or typed text into actionable, categorized cards across 3 core life buckets: Personal Finance, Learnings, and Work Life.
 
---
 
### 1. Brand Identity & Visual Design (JioStar Cosmic Blue & Red Aesthetic)
1. **Brand Logo Mark (ARHATA - OS):**
   - A distinctive vector logo mark featuring a stylized mindfulness Zen circle (Ensō) fused with dynamic audio voice frequency waves that subtly form an abstract letter **"A"**.
   - Paired with crisp editorial typography (`ARAHATA · OS`) in wide uppercase letter-spacing.
   - Displayed prominently in the top header, the favicon, and the presentation pitch deck.
 
2. **JioStar Theme Palette & Backdrop:**
   - **Base Canvas:** Deep cosmic midnight navy (`#070914` / `#0A0D1A`).
   - **Cosmic Aurora Glow:** Ambient dual-radial mesh gradient blending deep electric royal blue (`#1D4ED8` / `#2563EB`) on the top-left/center with vibrant star crimson & ruby magenta (`#E11D48` / `#F43F5E`) on the bottom-right and behind interactive elements.
   - **Glassmorphism:** Translucent frosted dark cards (`bg-white/[0.04]` to `bg-white/[0.08]`, `backdrop-blur-xl`, with subtle hairline borders `border-white/10`).
   - **Bucket Accent Glows:**
     - Personal Finance: Radiant Emerald / Teal glow.
     - Learnings: Luminous Violet / Lavender glow.
     - Work Life: Warm Amber / Sunset Rose glow.
   - **Typography:** Display serif headers (Fraunces or Playfair) paired with high-legibility sans body (Inter) in crisp white and soft metallic silver.
 
---
 
### 2. Personalized User View & Experience
1. **Dynamic Time-Aware Personal Greeting:**
   - Instead of a generic title, greet the active user dynamically based on the local hour and active profile:
     - Morning: *"Good morning, [User Name] · What's on your mind?"*
     - Afternoon/Evening: *"Good evening, [User Name] · Capture your reflections"*
   - In Vault: *"[User Name]'s Vault ([N] active cards)"*.
   - In Review: *"[User Name]'s Weekly Balance & Focus"*.
2. **Profile Avatar & Quick-Switch:**
   - Dropdown profile switcher allowing judges or testers to switch between profiles or create a "+ New Profile".
3. **Personalized Quick Context Pill:**
   - A lightweight summary badge above the input: e.g. *"₹12,000 due this week · 2 high-priority items pending"*.
 
---
 
### 3. Multi-Profile / Isolated Local Tester System
Because multiple judges or testers might try the app on the same browser:
1. **Isolated Storage:** Notes are keyed strictly per profile ID: `arahata-notes-v1:<profile-id>`.
2. **Clean Onboarding:**
   - The initial default profile ("Tester 1") loads 6 pre-seeded realistic sample notes (expenses, reminders, learnings, ideas).
   - Any newly created tester profile starts completely empty so their data never pollutes other tests.
3. **State Isolation:** Switching profiles immediately clears input drafts, audio recordings, active filters, and ongoing text-to-speech briefings.
 
---
 
### 4. Hackathon & Deployment Constraints (Strict Zero-Key First Run)
1. **Zero-Key Out of the Box:** The app MUST boot and work completely offline without requiring any API keys, Supabase backend, or environment variables on first launch.
2. **Docker Setup:**
   - `Dockerfile` based on `oven/bun:1` serving on port 3000 (`bunx vite dev --host 0.0.0.0 --port 3000`).
   - `docker-compose.yml` exposing port 3000 (`ports: - "3000:3000"`).
   - `.dockerignore` and `.env.example` (with optional `LOVABLE_API_KEY=your-key-here` marked optional).
3. **Data Persistence:** Use browser `localStorage` — no external database setup required.
 
---
 
### 5. Core Three-Tab Architecture
 
#### Tab 1: Capture (Voice & Thought Intake)
- **Web Speech API Dictation:** Push-to-talk mic button with an energetic pulsating glow ring (cycling blue-to-red). Support language pills: English (`en-IN`), Hindi (`hi-IN`), and Kannada (`kn-IN`).
- **Text Area Fallback:** Editable text box for typing or fine-tuning transcripts.
- **AI Sorting Toggle:** Checkbox for "AI Sorting" (default ON). When unchecked or if no key is configured, automatically falls back to on-device regex/keyword heuristics with a clear indicator.
- **"Organize" Button:** Parses input into distinct thoughts, extracts dates/amounts/alerts, shows a quick summary card (e.g., "Sorted into 3 cards"), and moves to Vault.
 
#### Tab 2: Vault (Categorized Action Board)
- **Item Categorization:**
  - **3 Life Buckets:** Personal Finance (emerald), Learnings (violet), Work Life (rose/amber).
  - **4 Thought Types:** Reminder, Learning, Idea, Work To-do.
- **Card Metadata Display:** Relative/absolute due dates, currency amounts (₹), and alert lead times (e.g., "Alert 2h before").
- **Smart Completion Verbs:** Custom verbs per item type (Finance: "Paid", Learning: "Applied", Idea: "Reviewed", To-do: "Done").
- **Filtering & Search:** Filter pills by life bucket and type grid.
- **Calendar Export:** "Export .ics" button generating RFC 5545 calendar files with active `VALARM` triggers for any scheduled reminder.
 
#### Tab 3: Review (Balance Scorecard & Audio Briefing)
- **Daily / Weekly Toggle:** Aggregates stats for completed vs. pending tasks.
- **Balance Scorecard:** Visual progress bars displaying activity balance across Personal Finance, Learnings, and Work Life with glowing fills.
- **"Where You're Lacking" Radar:** Highlights the neglected bucket or high-priority overdue payments/tasks.
- **"Listen to Briefing":** Uses Web Speech Synthesis (`speechSynthesis`) to speak aloud a natural-language morning/evening briefing summarizing today's key tasks and focus areas.
 
---
 
### 6. Hybrid Intelligence (AI Gateway + On-Device Fallback)
1. **Server Function (`aiClassify`):**
   - Uses Lovable AI Gateway (`@lovable.dev/ai-gateway`) with `openai/gpt-6.1-sol` using structured JSON schema.
   - Splits a single run-on thought into discrete items.
   - Extracts: `bucket`, `type`, `due` (ISO with timezone offset), `amount` (numeric ₹), and `alertMinutes`.
2. **On-Device Rule Engine (Fallback):**
   - Heuristic pattern-matching for rupee values (`₹`, `rs`, `rupees`), relative dates ("tomorrow at 6pm", "next Tuesday"), alert triggers ("alert me X hours before"), and keyword-based bucket classifiers.
   - Runs instantly if `LOVABLE_API_KEY` is absent or network fails, displaying a friendly badge: "Key not set — on-device sorting used".

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://mindful-memo-orbit.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/3f3571dd-e8fd-40a7-bebd-1043b53cbe2b).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
