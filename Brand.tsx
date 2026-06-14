"use client";

import Link from "next/link";
import { useApp, useActiveStudent } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { MasteryRing } from "@/components/Mastery";
import { CodeChip, Pill } from "@/components/Brand";
import { overallMastery, chooseNextTopic, masteryScore, band, BAND_META } from "@/lib/mastery";
import { UNITS, getTopic, getUnitForTopic, ALL_TOPICS } from "@/lib/ced";

export default function StudentToday() {
  const student = useActiveStudent();
  const { state } = useApp();
  const overall = overallMastery(student);
  const pick = chooseNextTopic(student);

  // three weakest *seen* skills to surface
  const weakest = ALL_TOPICS.map((t) => ({ t, s: masteryScore(student.mastery[t.id]), rec: student.mastery[t.id] }))
    .filter((x) => x.rec && x.rec.attempts > 0)
    .sort((a, b) => a.s - b.s)
    .slice(0, 3);

  const openAssignments = state.assignments.filter(
    (a) => a.results[student.id]?.status === "assigned"
  );

  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-7">
      <PageHeader
        title={`Hi, ${student.name.split(" ")[0]} ${student.avatar}`}
        subtitle="Here's where you stand and what to work on next."
        right={
          <div className="flex gap-3">
            <div className="card px-4 py-2 text-center">
              <div className="font-display text-xl font-700 text-gold">🔥 {student.streak}</div>
              <div className="text-[11px] text-ink-soft">day streak</div>
            </div>
            <div className="card px-4 py-2 text-center">
              <div className="font-display text-xl font-700 text-brand">{student.xp.toLocaleString()}</div>
              <div className="text-[11px] text-ink-soft">XP</div>
            </div>
          </div>
        }
      />

      <div className="grid md:grid-cols-[260px_1fr] gap-5">
        {/* Overall mastery */}
        <div className="card p-6 flex flex-col items-center">
          <MasteryRing value={overall} sublabel="exam-ready" size={150} stroke={14} />
          <div className="text-sm text-ink-soft mt-3 text-center">
            Overall mastery across Units 1–3
          </div>
          <Link
            href="/student/path"
            className="mt-4 w-full text-center bg-paper hover:bg-line text-ink font-600 text-sm py-2.5 rounded-xl transition-colors"
          >
            View skill path
          </Link>
        </div>

        {/* Recommended next — Tandem Trainer hook */}
        <div className="card p-6 flex flex-col justify-between" style={{ background: "linear-gradient(135deg,#5b4be6,#7c5cff)" }}>
          <div>
            <div className="text-white/80 text-xs font-600 uppercase tracking-wider mb-2">
              ✦ Tandem Trainer recommends
            </div>
            <div className="flex items-center gap-2 mb-2">
              <CodeChip code={pick.topicId} accent="#ffffff" />
              <span className="text-white font-display text-xl font-700">
                {getTopic(pick.topicId)?.title}
              </span>
            </div>
            <p className="text-white/85 text-sm leading-relaxed max-w-md">{pick.reason}</p>
          </div>
          <div className="flex gap-3 mt-5">
            <Link
              href="/student/trainer"
              className="bg-white text-brand font-700 text-sm px-5 py-2.5 rounded-xl hover:bg-white/90 transition-colors"
            >
              Start training
            </Link>
            <Link
              href={`/student/practice/${pick.topicId}`}
              className="bg-white/15 text-white font-600 text-sm px-5 py-2.5 rounded-xl hover:bg-white/25 transition-colors"
            >
              Practice this topic
            </Link>
          </div>
        </div>
      </div>

      {/* Weak skills + assignments */}
      <div className="grid md:grid-cols-2 gap-5 mt-5">
        <div className="card p-6">
          <h2 className="font-display text-lg font-700 mb-1">Sharpen these</h2>
          <p className="text-sm text-ink-soft mb-4">Your three lowest-accuracy skills so far.</p>
          <div className="space-y-2.5">
            {weakest.length === 0 && (
              <p className="text-sm text-ink-soft">Practice a few topics to see targeted suggestions.</p>
            )}
            {weakest.map(({ t, rec }) => {
              const u = getUnitForTopic(t.id)!;
              const b = band(rec);
              return (
                <Link
                  key={t.id}
                  href={`/student/practice/${t.id}`}
                  className="flex items-center gap-3 p-3 rounded-xl border border-line hover:border-brand/40 transition-colors"
                >
                  <CodeChip code={t.num} accent={`var(--unit-${u.color})`} />
                  <span className="text-sm font-500 text-ink flex-1 truncate">{t.title}</span>
                  <span
                    className="text-[11px] font-600 px-2 py-0.5 rounded-full"
                    style={{ background: `${BAND_META[b].color}22`, color: BAND_META[b].color }}
                  >
                    {BAND_META[b].label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="card p-6">
          <h2 className="font-display text-lg font-700 mb-1">From Ms. Rivera</h2>
          <p className="text-sm text-ink-soft mb-4">Assignments waiting for you.</p>
          <div className="space-y-2.5">
            {openAssignments.length === 0 && (
              <p className="text-sm text-ink-soft">You&apos;re all caught up. Nice. 🎉</p>
            )}
            {openAssignments.map((a) => (
              <Link
                key={a.id}
                href="/student/assignments"
                className="flex items-center gap-3 p-3 rounded-xl border border-line hover:border-brand/40 transition-colors"
              >
                <span className="text-lg">✎</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-600 text-ink truncate">{a.title}</div>
                  <div className="flex gap-1 mt-1">
                    {a.topicIds.map((id) => (
                      <CodeChip key={id} code={id} />
                    ))}
                  </div>
                </div>
                <Pill tone="warn">{a.dueLabel}</Pill>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Unit progress strip */}
      <div className="card p-6 mt-5">
        <h2 className="font-display text-lg font-700 mb-4">Progress by unit</h2>
        <div className="space-y-4">
          {UNITS.map((u) => {
            const scores = u.topics.map((t) => masteryScore(student.mastery[t.id]));
            const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
            return (
              <div key={u.id}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-600 text-ink">
                    Unit {u.num} · {u.title}
                  </span>
                  <span className="font-mono text-ink-soft">{Math.round(avg * 100)}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-paper overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${avg * 100}%`, background: `var(--unit-${u.color})` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
