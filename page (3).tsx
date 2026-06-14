"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { TandemLogo, Wordmark } from "@/components/Brand";
import { UNITS } from "@/lib/ced";
import type { Role } from "@/lib/types";

export default function Home() {
  const router = useRouter();
  const { setRole } = useApp();

  function enter(role: Role, href: string) {
    setRole(role);
    router.push(href);
  }

  return (
    <main className="min-h-screen bg-paper text-ink">
      {/* Top bar */}
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Wordmark />
        <span className="text-xs font-mono text-ink-soft hidden sm:block">teachtandem.com · mockup</span>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-16 grid md:grid-cols-[1.1fr_0.9fr] gap-12 items-center">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-600 text-brand bg-brand/10 border border-brand/20 rounded-full px-3 py-1 mb-6">
            <span className="font-mono">1.1</span> Change in Tandem
          </div>
          <h1 className="font-display text-4xl md:text-6xl font-700 leading-[1.05] tracking-tight">
            AP Precalculus,
            <br />
            taught <span className="text-brand">in tandem</span>.
          </h1>
          <p className="mt-6 text-lg text-ink-soft max-w-xl leading-relaxed">
            Tandem doesn&apos;t replace the teacher — it connects the teacher to the classroom
            like never before, in a data-driven approach that prepares students to succeed on the
            AP Precalculus exam.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={() => enter("student", "/student")}
              className="bg-brand hover:bg-brand-dark text-white font-600 px-6 py-3 rounded-xl shadow-pop transition-colors"
            >
              Enter as Student
            </button>
            <button
              onClick={() => enter("teacher", "/teacher")}
              className="bg-white border border-line hover:border-brand/40 text-ink font-600 px-6 py-3 rounded-xl transition-colors"
            >
              Enter as Teacher
            </button>
            <button
              onClick={() => enter("admin", "/admin")}
              className="bg-white border border-line hover:border-brand/40 text-ink-soft font-600 px-6 py-3 rounded-xl transition-colors"
            >
              Admin
            </button>
          </div>
        </div>

        {/* Hero signature — two curves moving in tandem (covariation) */}
        <div className="card p-6">
          <CovariationDemo />
        </div>
      </section>

      {/* Role cards */}
      <section className="max-w-6xl mx-auto px-6 pb-16 grid md:grid-cols-3 gap-5">
        <RoleCard
          tone="var(--unit-coral)"
          title="Student"
          tagline="Learn, practice, climb."
          points={[
            "Highest-leverage micro-lessons per topic",
            "AP-style questions: MC, fill-in, sliders, graphs",
            "Tandem Trainer adapts to your weak spots",
            "Streaks & XP to keep the momentum",
          ]}
          onClick={() => enter("student", "/student")}
        />
        <RoleCard
          tone="var(--unit-teal)"
          title="Teacher"
          tagline="See the whole class, clearly."
          points={[
            "Per-topic mastery heatmap, by CED skill code",
            "Assign assessments & homework in two clicks",
            "Gradebook synced to practice data",
            "Spot class-wide trends before the exam",
          ]}
          onClick={() => enter("teacher", "/teacher")}
        />
        <RoleCard
          tone="var(--unit-indigo)"
          title="Admin"
          tagline="Run the platform."
          points={[
            "Teachers, classes & rosters at a glance",
            "Question-template library health",
            "CED coverage across Units 1–3",
            "Impersonate any role for support",
          ]}
          onClick={() => enter("admin", "/admin")}
        />
      </section>

      {/* CED spine strip */}
      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="text-xs uppercase tracking-wider text-ink-soft font-600 mb-3">
          Built on the College Board CED skill codes
        </div>
        <div className="grid sm:grid-cols-3 gap-3">
          {UNITS.map((u) => (
            <div key={u.id} className="card p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-700" style={{ color: `var(--unit-${u.color})` }}>
                  Unit {u.num}
                </span>
                <span className="text-xs text-ink-soft">{u.examWeight} of exam</span>
              </div>
              <div className="font-display font-600 mt-1 text-ink">{u.title}</div>
              <div className="text-xs text-ink-soft mt-1">{u.topics.length} topics</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center gap-2 text-sm text-ink-soft">
          <TandemLogo size={20} />
          <span>TeachTandem — Phase 1 practice-app mockup. Data lives in your browser.</span>
        </div>
      </footer>
    </main>
  );
}

function RoleCard({
  title,
  tagline,
  points,
  tone,
  onClick,
}: {
  title: string;
  tagline: string;
  points: string[];
  tone: string;
  onClick: () => void;
}) {
  return (
    <button onClick={onClick} className="card p-6 text-left hover:shadow-pop transition-shadow group">
      <div className="h-1.5 w-12 rounded-full mb-4" style={{ background: tone }} />
      <div className="font-display text-xl font-700 text-ink">{title}</div>
      <div className="text-sm text-ink-soft mb-4">{tagline}</div>
      <ul className="space-y-1.5">
        {points.map((p) => (
          <li key={p} className="text-sm text-ink-soft flex gap-2">
            <span style={{ color: tone }}>›</span>
            {p}
          </li>
        ))}
      </ul>
      <div className="mt-5 text-sm font-600 text-brand group-hover:translate-x-1 transition-transform">
        Open {title.toLowerCase()} mode →
      </div>
    </button>
  );
}

function CovariationDemo() {
  // Two SVG curves: input track (teal) and output track (coral) moving together.
  const W = 360;
  const H = 220;
  const pts = Array.from({ length: 60 }, (_, i) => i);
  const f = (x: number) => Math.sin((x / 60) * Math.PI * 1.5);
  const teal = pts.map((i) => `${(i / 59) * W},${H / 2 - f(i) * 60}`).join(" ");
  const coral = pts.map((i) => `${(i / 59) * W},${H / 2 - f(i) * 60 * 0.55 - 25}`).join(" ");
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-600 text-ink-soft">Two quantities, varying together</span>
        <span className="font-mono text-[11px] text-ink-soft">covariation</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="overflow-visible">
        <polyline points={teal} fill="none" stroke="var(--unit-teal)" strokeWidth={3} strokeLinecap="round" />
        <polyline points={coral} fill="none" stroke="var(--unit-coral)" strokeWidth={3} strokeLinecap="round" />
        <circle cx={W} cy={H / 2 - f(59) * 60} r={5} fill="var(--unit-teal)" />
        <circle cx={W} cy={H / 2 - f(59) * 60 * 0.55 - 25} r={5} fill="var(--unit-coral)" />
      </svg>
      <div className="flex gap-4 mt-2 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 rounded-full" style={{ background: "var(--unit-teal)" }} /> student
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-1 rounded-full" style={{ background: "var(--unit-coral)" }} /> teacher insight
        </span>
      </div>
    </div>
  );
}
