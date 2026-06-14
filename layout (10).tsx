"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { CodeChip, Stat } from "@/components/Brand";
import { MasteryRing } from "@/components/Mastery";
import { UNITS, ALL_TOPICS } from "@/lib/ced";
import {
  overallMastery,
  masteryScore,
  band,
  BAND_META,
  accuracy,
  staleness,
  chooseNextTopic,
} from "@/lib/mastery";

export default function TeacherStudentDetail() {
  const params = useParams();
  const id = String(params.id);
  const { state } = useApp();
  const student = state.students.find((s) => s.id === id);

  if (!student) {
    return (
      <div className="max-w-3xl mx-auto px-5 md:px-8 py-10">
        <p className="text-ink-soft">Student not found.</p>
        <Link href="/teacher" className="text-brand font-600 text-sm">
          ← Back to class overview
        </Link>
      </div>
    );
  }

  const overall = overallMastery(student);

  // Per-unit averages for this student
  const unitRows = UNITS.map((u) => {
    const scores = u.topics.map((t) => masteryScore(student.mastery[t.id]));
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
    const practiced = u.topics.filter(
      (t) => (student.mastery[t.id]?.attempts ?? 0) > 0
    ).length;
    return { unit: u, avg, practiced };
  });

  // Weakest practiced skills (teacher needs to know where to intervene)
  const weakest = ALL_TOPICS.map((t) => ({
    topic: t,
    rec: student.mastery[t.id],
    score: masteryScore(student.mastery[t.id]),
  }))
    .filter((x) => (x.rec?.attempts ?? 0) > 0)
    .sort((a, b) => a.score - b.score)
    .slice(0, 6);

  // What Tandem Trainer would serve next — shown so the teacher can see the engine's logic
  const pick = chooseNextTopic(student);
  const pickTopic = ALL_TOPICS.find((t) => t.id === pick.topicId);

  const totalAttempts = ALL_TOPICS.reduce(
    (sum, t) => sum + (student.mastery[t.id]?.attempts ?? 0),
    0
  );

  // Assignments this student is part of
  const studentAssignments = state.assignments
    .filter((a) => a.results[student.id])
    .map((a) => ({ a, res: a.results[student.id] }));

  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-7">
      <Link
        href="/teacher"
        className="text-sm text-ink-soft hover:text-brand font-600 mb-3 inline-block"
      >
        ← Class overview
      </Link>

      <PageHeader
        title={`${student.avatar} ${student.name}`}
        subtitle={`${state.classes[0].name} · ${state.classes[0].period}`}
      />

      {/* top summary */}
      <div className="grid md:grid-cols-[auto_1fr] gap-5 mb-5">
        <div className="card p-6 grid place-items-center">
          <MasteryRing value={overall} size={140} sublabel="overall mastery" />
        </div>
        <div className="card p-6 grid grid-cols-2 md:grid-cols-3 gap-6 items-center">
          <Stat value={`${student.xp.toLocaleString()}`} label="XP earned" accent="var(--brand)" />
          <Stat value={`${student.streak}🔥`} label="Day streak" accent="var(--unit-coral)" />
          <Stat value={totalAttempts} label="Questions answered" />
          <Stat
            value={`${Math.round(overall * 100)}%`}
            label="Exam readiness"
            accent={overall >= 0.65 ? "var(--band-mastered)" : "var(--band-weak)"}
          />
          <Stat
            value={weakest.length ? weakest.length : "0"}
            label="Skills needing work"
            accent="var(--band-weak)"
          />
          <Stat
            value={
              ALL_TOPICS.filter((t) => band(student.mastery[t.id]) === "mastered").length
            }
            label="Skills mastered"
            accent="var(--band-mastered)"
          />
        </div>
      </div>

      {/* trainer transparency panel */}
      {pickTopic && (
        <div className="card p-5 mb-5 border-l-4" style={{ borderLeftColor: "var(--brand)" }}>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-brand">✦</span>
            <h2 className="font-display font-700">Tandem Trainer would serve next:</h2>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <CodeChip code={pickTopic.num} accent="var(--brand)" />
            <span className="font-600 text-ink">{pickTopic.title}</span>
            <span className="text-sm text-ink-soft">— {pick.reason}</span>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        {/* per-unit */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-700 mb-4">Mastery by unit</h2>
          <div className="space-y-4">
            {unitRows.map(({ unit, avg, practiced }) => (
              <div key={unit.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-600 text-ink">
                    Unit {unit.num} · {unit.title}
                  </span>
                  <span className="font-mono text-ink-soft">{Math.round(avg * 100)}%</span>
                </div>
                <div className="h-2.5 rounded-full bg-paper overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${avg * 100}%`, background: `var(--unit-${unit.color})` }}
                  />
                </div>
                <div className="text-[11px] text-ink-soft mt-0.5">
                  {practiced}/{unit.topics.length} topics practiced
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* weakest */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-700 mb-1">Lowest skills</h2>
          <p className="text-sm text-ink-soft mb-4">
            Where this student needs the most support.
          </p>
          <div className="space-y-2.5">
            {weakest.length === 0 && (
              <p className="text-sm text-ink-soft">No practice data yet.</p>
            )}
            {weakest.map(({ topic, rec, score }) => (
              <div key={topic.id} className="flex items-center gap-3">
                <CodeChip
                  code={topic.num}
                  accent={`var(--unit-${UNITS.find((u) => u.id === topic.unitId)!.color})`}
                />
                <span className="text-sm text-ink flex-1 truncate">{topic.title}</span>
                <span className="font-mono text-[11px] text-ink-soft">
                  {rec ? `${rec.correct}/${rec.attempts}` : "—"}
                </span>
                <div className="w-20 h-2 rounded-full bg-paper overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${score * 100}%`, background: BAND_META[band(rec)].color }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* assignment history */}
      <div className="card p-6 mb-5">
        <h2 className="font-display text-lg font-700 mb-4">Assignments</h2>
        <div className="space-y-2">
          {studentAssignments.map(({ a, res }) => (
            <div
              key={a.id}
              className="flex items-center gap-3 py-2 border-b border-line last:border-0"
            >
              <span className="text-sm font-600 text-ink flex-1">{a.title}</span>
              <div className="flex gap-1">
                {a.topicIds.map((tid) => (
                  <CodeChip key={tid} code={tid} />
                ))}
              </div>
              {res.status === "complete" && res.score != null ? (
                <span
                  className="font-mono text-sm font-700 w-12 text-right"
                  style={{
                    color: res.score >= 0.65 ? "var(--band-mastered)" : "var(--band-weak)",
                  }}
                >
                  {Math.round(res.score * 100)}%
                </span>
              ) : (
                <span className="text-xs text-ink-soft w-12 text-right">assigned</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* full skill grid */}
      <div className="card p-6">
        <h2 className="font-display text-lg font-700 mb-4">Every CED topic</h2>
        <div className="space-y-5">
          {UNITS.map((u) => (
            <div key={u.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className="font-700 text-sm" style={{ color: `var(--unit-${u.color})` }}>
                  Unit {u.num}
                </span>
                <span className="text-xs text-ink-soft">{u.title}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {u.topics.map((t) => {
                  const rec = student.mastery[t.id];
                  const b = band(rec);
                  return (
                    <span
                      key={t.id}
                      title={`${t.num} ${t.title} · ${BAND_META[b].label}${
                        rec?.attempts ? ` (${Math.round(accuracy(rec) * 100)}%)` : ""
                      }${staleness(rec) > 0.6 && rec?.attempts ? " · due for review" : ""}`}
                      className="font-mono text-[10px] px-1.5 py-1 rounded-md border"
                      style={{
                        background: `${BAND_META[b].color}1a`,
                        borderColor: `${BAND_META[b].color}55`,
                        color: "var(--ink)",
                      }}
                    >
                      {t.num}
                    </span>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
