"use client";

import Link from "next/link";
import { useClass } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { CodeChip, Stat, Pill } from "@/components/Brand";
import { UNITS, ALL_TOPICS, getTopic } from "@/lib/ced";
import { overallMastery, masteryScore, band, BAND_META, accuracy } from "@/lib/mastery";

export default function TeacherOverview() {
  const { klass, students } = useClass();

  const classAvg =
    students.reduce((sum, s) => sum + overallMastery(s), 0) / students.length;

  // exam-ready = students above 65% overall
  const examReady = students.filter((s) => overallMastery(s) >= 0.65).length;

  // class average mastery per topic, to surface most-missed
  const topicAvg = ALL_TOPICS.map((t) => {
    const scores = students.map((s) => masteryScore(s.mastery[t.id]));
    const seen = students.filter((s) => (s.mastery[t.id]?.attempts ?? 0) > 0).length;
    return {
      topic: t,
      avg: scores.reduce((a, b) => a + b, 0) / scores.length,
      seen,
    };
  });
  const mostMissed = topicAvg
    .filter((x) => x.seen >= 3)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7">
      <PageHeader
        title={klass.name}
        subtitle={`${klass.period} · ${students.length} students · Ms. Rivera`}
        right={
          <Link
            href="/teacher/assignments"
            className="bg-brand hover:bg-brand-dark text-white font-600 text-sm px-5 py-2.5 rounded-xl shadow-pop transition-colors"
          >
            + Assign work
          </Link>
        }
      />

      {/* stat row */}
      <div className="card p-6 grid grid-cols-2 md:grid-cols-4 gap-6 mb-5">
        <Stat value={`${Math.round(classAvg * 100)}%`} label="Class avg mastery" accent="var(--band-proficient)" />
        <Stat value={`${examReady}/${students.length}`} label="On track for exam (≥65%)" accent="var(--band-mastered)" />
        <Stat value={students.length} label="Active students" />
        <Stat value={ALL_TOPICS.length} label="CED topics tracked" accent="var(--brand)" />
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-5">
        {/* unit trends */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-700 mb-4">Class mastery by unit</h2>
          <div className="space-y-4">
            {UNITS.map((u) => {
              const scores = students.flatMap((s) => u.topics.map((t) => masteryScore(s.mastery[t.id])));
              const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
              return (
                <div key={u.id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-600 text-ink">Unit {u.num} · {u.title}</span>
                    <span className="font-mono text-ink-soft">{Math.round(avg * 100)}%</span>
                  </div>
                  <div className="h-2.5 rounded-full bg-paper overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${avg * 100}%`, background: `var(--unit-${u.color})` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* most missed */}
        <div className="card p-6">
          <h2 className="font-display text-lg font-700 mb-1">Where the class is struggling</h2>
          <p className="text-sm text-ink-soft mb-4">Lowest class-average skills (3+ students practiced).</p>
          <div className="space-y-2">
            {mostMissed.map(({ topic, avg }) => {
              const u = UNITS.find((x) => x.id === topic.unitId)!;
              return (
                <div key={topic.id} className="flex items-center gap-3">
                  <CodeChip code={topic.num} accent={`var(--unit-${u.color})`} />
                  <span className="text-sm text-ink flex-1 truncate">{topic.title}</span>
                  <div className="w-24 h-2 rounded-full bg-paper overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${avg * 100}%`, background: "var(--band-weak)" }} />
                  </div>
                  <span className="font-mono text-xs text-ink-soft w-9 text-right">{Math.round(avg * 100)}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* HEATMAP */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <div>
            <h2 className="font-display text-lg font-700">Mastery heatmap</h2>
            <p className="text-sm text-ink-soft">Every student × every CED topic. Click a name for the full picture.</p>
          </div>
          <div className="flex gap-3">
            {(["weak", "developing", "proficient", "mastered"] as const).map((b) => (
              <span key={b} className="flex items-center gap-1.5 text-xs text-ink-soft">
                <span className="w-3 h-3 rounded" style={{ background: BAND_META[b].color }} />
                {BAND_META[b].label}
              </span>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto -mx-2 px-2">
          <table className="border-separate" style={{ borderSpacing: "2px" }}>
            <thead>
              <tr>
                <th className="sticky left-0 bg-white z-10"></th>
                {UNITS.map((u) => (
                  <th
                    key={u.id}
                    colSpan={u.topics.length}
                    className="text-left text-xs font-700 pb-1 pl-1"
                    style={{ color: `var(--unit-${u.color})` }}
                  >
                    Unit {u.num}
                  </th>
                ))}
              </tr>
              <tr>
                <th className="sticky left-0 bg-white z-10"></th>
                {ALL_TOPICS.map((t) => (
                  <th key={t.id} className="align-bottom">
                    <span className="block font-mono text-[9px] text-ink-soft -rotate-90 origin-center h-10 w-4 mx-auto whitespace-nowrap">
                      {t.num}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td className="sticky left-0 bg-white z-10 pr-2">
                    <Link
                      href={`/teacher/student/${s.id}`}
                      className="flex items-center gap-2 text-sm font-600 text-ink hover:text-brand whitespace-nowrap"
                    >
                      <span>{s.avatar}</span>
                      {s.name}
                    </Link>
                  </td>
                  {ALL_TOPICS.map((t) => {
                    const rec = s.mastery[t.id];
                    const b = band(rec);
                    return (
                      <td key={t.id}>
                        <Link href={`/teacher/student/${s.id}`}>
                          <span
                            title={`${s.name} · ${t.num} ${t.title} · ${BAND_META[b].label}${
                              rec && rec.attempts ? ` (${Math.round(accuracy(rec) * 100)}%)` : ""
                            }`}
                            className="block w-4 h-4 rounded-[3px] hover:ring-2 hover:ring-brand/40 transition-all"
                            style={{ background: BAND_META[b].color }}
                          />
                        </Link>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
