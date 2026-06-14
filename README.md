# TeachTandem — interactive mockup

> _Tandem doesn't replace the teacher — it connects the teacher to the classroom like never before, in a data-driven approach to prepare students for the AP Precalculus exam._

This is a **runnable mockup** of TeachTandem: a Duolingo-style AP Precalculus practice platform with three modes — **Student**, **Teacher**, and **Admin**. It's a real Next.js app (not a single HTML file), so it has navigation, "memory" that persists in your browser, and a structure you can grow into the real product.

Everything is organized around the **College Board CED skill codes** (e.g. `1.2`, `2.3`) — those codes are the spine of every question, dashboard, and mastery record.

---

## What's inside

**Student mode**
- **Today** — daily dashboard: XP, streak, overall mastery ring, weak-skill callouts, assignments due.
- **Skill Path** — a winding Duolingo-style path through every CED topic in Units 1–3, colored by mastery.
- **Tandem Trainer** — adaptive differentiated practice. It explains *why* it picked each skill (low accuracy / overdue for review), so the logic is transparent to students, parents, and admins.
- **Assignments** — teacher-assigned question sets the student completes inline.
- AP-style questions in four interactive formats: multiple choice, fill-in, slider, and click-the-graph. Questions are **template-generated**, so each attempt is a fresh variant (this is what defeats answer-sharing).

**Teacher mode**
- **Class Overview** — class averages, "where the class is struggling," and a full **student × topic mastery heatmap**.
- **Per-student drill-down** — click any student for unit-by-unit mastery, lowest skills, assignment history, and what the Trainer would serve them next.
- **Assignments** — create assignments by picking CED topics from a visual picker.
- **Gradebook** — every student's overall mastery and per-assignment scores in one synced grid.

**Admin mode (you)**
- Platform stats, content-library health (template + lesson coverage per topic), the full CED coverage map, class rosters, **"view as" impersonation** for any role/student, and a **reset demo data** button.

---

## Run it on your computer (5 minutes)

You'll need **Node.js 18.18 or newer**. If you don't have it: download the "LTS" version from <https://nodejs.org> and install it (just click through).

1. Open a terminal **in this project folder** (the one containing `package.json`).
2. Install the dependencies — do this once:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm run dev
   ```
4. Open the link it prints — usually <http://localhost:3000> — in your browser.

You'll land on the role-picker. Use the **role switcher in the sidebar** (Student / Teacher / Admin) to move between modes. The student dropdown lets you view the class as different students.

To stop the app, press `Ctrl + C` in the terminal.

> **About "memory":** the mockup saves all progress in your browser's local storage, so refreshing keeps your place. Different browsers (or a private window) start fresh. The Admin → **Reset demo data** button restores the original seeded class. _(When this becomes the real product, this same data layer gets swapped for Supabase — no UI changes needed.)_

---

## Put it on GitHub and deploy with Vercel (free)

This is the workflow your spec already locked in: **you push to GitHub, Vercel auto-deploys.**

**1. Push to GitHub**
- Create a new empty repository on GitHub (e.g. `teachtandem`).
- In a terminal in this folder:
  ```bash
  git init
  git add .
  git commit -m "TeachTandem mockup"
  git branch -M main
  git remote add origin https://github.com/YOUR-USERNAME/teachtandem.git
  git push -u origin main
  ```
  (`node_modules` is already git-ignored, so it won't be uploaded.)

**2. Deploy on Vercel**
- Go to <https://vercel.com>, sign in with GitHub.
- Click **Add New → Project**, pick your `teachtandem` repo, and click **Deploy**.
- Vercel auto-detects Next.js. No settings to change. In ~1 minute you'll get a live URL.
- After this, **every `git push` redeploys automatically.** You point teachtandem.com at it whenever you're ready (Vercel → Project → Settings → Domains).

---

## How it's built (for whoever helps you extend it)

- **Next.js 14 (App Router) + TypeScript + Tailwind CSS.**
- `lib/ced.ts` — the CED unit/topic/skill catalog (Units 1–3, all 44 exam-assessed topics).
- `lib/questions.ts` — parameterized question generators; one template → hundreds of variants. `gen_generic` is the fallback so every topic is answerable today; bespoke templates are added per topic.
- `lib/mastery.ts` — the honest, no-ML adaptive engine: priority = weakness × 0.7 + staleness × 0.3 (spaced repetition), and it returns a plain-English reason for each pick.
- `lib/store.tsx` — a single localStorage-backed data layer. **This is the one place that becomes Supabase later** — every screen reads through it, so the UI doesn't change when the backend does.
- `lib/seed.ts` — the demo class (Ms. Rivera, Period 3, 10 students with realistic mastery shapes).
- `components/` — shared UI (brand mark, mastery rings, the app shell + role switcher, the question card).

### Folder map
```
app/
  page.tsx              role picker / landing
  student/              Today, Skill Path, Trainer, Assignments, Practice
  teacher/              Overview + heatmap, per-student, Assignments, Gradebook
  admin/                Admin console
components/             Brand, Mastery, AppShell, QuestionCard
lib/                    ced, questions, mastery, lessons, seed, store, types
```

---

## Roadmap (deferred to later phases, per the spec)
- Real auth + Supabase persistence (swap `lib/store.tsx`).
- Expanding bespoke question templates to all 44 topics.
- Full per-topic learning-objective lists (the catalog currently carries representative skill codes).
- Curriculum delivery, marketplace, and billing — intentionally out of scope for Phase 1.
