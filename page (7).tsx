"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp, useClass } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { overallMastery } from "@/lib/mastery";

type SortKey = "name" | "overall";

export default function Gradebook() {
  const { state } = useApp();
  const { klass, students } = useClass();
  const assignments = state.assignments.filter((a) => a.classId === klass.id);
  const [sort, setSort] = useState<SortKey>("name");

  const rows = students
    .map((s) => {
      const overall = overallMastery(s);
      const grades = assignments.map((a) => a.results[s.id]);
      const done = grades.filter((g) => g?.status === "complete" && g.score != null);
      const assignAvg =
        done.length > 0
          ? done.reduce((sum, g) => sum + (g!.score ?? 0), 0) / done.length
          : null;
      return { student: s, overall, assignAvg };
    })
    .sort((a, b) =>
      sort === "name"
        ? a.student.name.localeCompare(b.student.name)
        : b.overall - a.overall
    );

  function cellColor(score: number) {
    if (score >= 0.85) return "var(--band-mastered)";
    if (score >= 0.65) return "var(--band-proficient)";
    if (score >= 0.4) return "var(--band-developing)";
    return "var(--band-weak)";
  }

  return (
    <div className="max-w-6xl mx-auto px-5 md:px-8 py-7">
      <PageHeader
        title="Gradebook"
        subtitle={`${klass.name} · ${klass.period} · synced with practice + assignments`}
        right={
          <div className="flex gap-1 text-xs">
            {(["name", "overall"] as SortKey[]).map((k) => (
              <button
                key={k}
                onClick={() => setSort(k)}
                className={`px-3 py-1.5 rounded-lg font-600 border capitalize ${
                  sort === k
                    ? "bg-ink text-white border-ink"
                    : "border-line text-ink-soft hover:border-brand/40"
                }`}
              >
                sort: {k === "overall" ? "mastery" : "name"}
              </button>
            ))}
          </div>
        }
      />

      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/60">
                <th className="text-left font-700 text-ink px-4 py-3 sticky left-0 bg-paper/60 z-10">
                  Student
                </th>
                <th className="text-center font-700 text-ink px-3 py-3 whitespace-nowrap">
                  Overall
                </th>
                {assignments.map((a) => (
                  <th
                    key={a.id}
                    className="px-3 py-3 font-600 text-ink-soft text-center min-w-[110px] align-bottom"
                  >
                    <div className="text-[11px] leading-tight">{a.title}</div>
                    <div className="text-[10px] text-ink-soft/70 font-mono mt-0.5">
                      {a.dueLabel}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ student: s, overall, assignAvg }) => (
                <tr key={s.id} className="border-b border-line last:border-0 hover:bg-paper/40">
                  <td className="px-4 py-2.5 sticky left-0 bg-white z-10">
                    <Link
                      href={`/teacher/student/${s.id}`}
                      className="flex items-center gap-2 font-600 text-ink hover:text-brand whitespace-nowrap"
                    >
                      <span>{s.avatar}</span>
                      {s.name}
                    </Link>
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className="inline-block font-mono font-700 px-2 py-0.5 rounded-md text-white text-xs"
                      style={{ background: cellColor(overall) }}
                    >
                      {Math.round(overall * 100)}%
                    </span>
                  </td>
                  {assignments.map((a) => {
                    const r = a.results[s.id];
                    return (
                      <td key={a.id} className="px-3 py-2.5 text-center">
                        {r?.status === "complete" && r.score != null ? (
                          <span
                            className="font-mono font-700 text-xs"
                            style={{ color: cellColor(r.score) }}
                          >
                            {Math.round(r.score * 100)}%
                          </span>
                        ) : (
                          <span className="text-[11px] text-ink-soft/60">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 mt-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded" style={{ background: "var(--band-mastered)" }} />
          85%+ mastered
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded" style={{ background: "var(--band-proficient)" }} />
          65%+ proficient
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded" style={{ background: "var(--band-developing)" }} />
          40%+ developing
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded" style={{ background: "var(--band-weak)" }} />
          below 40%
        </span>
        <span className="ml-auto">— = not yet submitted</span>
      </div>
    </div>
  );
}
