"use client";

import { useState } from "react";
import Link from "next/link";
import { useApp, useClass } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { CodeChip, Pill } from "@/components/Brand";
import { UNITS } from "@/lib/ced";
import type { Assignment } from "@/lib/types";

export default function TeacherAssignments() {
  const { state, addAssignment } = useApp();
  const { klass, students } = useClass();
  const [open, setOpen] = useState(false);

  const assignments = state.assignments.filter((a) => a.classId === klass.id);

  return (
    <div className="max-w-5xl mx-auto px-5 md:px-8 py-7">
      <PageHeader
        title="Assignments"
        subtitle={`${klass.name} · ${klass.period}`}
        right={
          <button
            onClick={() => setOpen(true)}
            className="bg-brand hover:bg-brand-dark text-white font-600 text-sm px-5 py-2.5 rounded-xl shadow-pop transition-colors"
          >
            + Assign work
          </button>
        }
      />

      <div className="space-y-3">
        {assignments.map((a) => {
          const completed = students.filter(
            (s) => a.results[s.id]?.status === "complete"
          ).length;
          const scored = students
            .map((s) => a.results[s.id])
            .filter((r) => r?.status === "complete" && r.score != null);
          const avg =
            scored.length > 0
              ? scored.reduce((sum, r) => sum + (r!.score ?? 0), 0) / scored.length
              : null;
          return (
            <div key={a.id} className="card p-5">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <h2 className="font-display font-700 text-ink">{a.title}</h2>
                    <Pill tone="neutral">{a.dueLabel}</Pill>
                  </div>
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {a.topicIds.map((tid) => {
                      const u = UNITS.find((x) => x.topics.some((t) => t.id === tid));
                      return (
                        <CodeChip
                          key={tid}
                          code={tid}
                          accent={u ? `var(--unit-${u.color})` : undefined}
                        />
                      );
                    })}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-ink-soft">
                    <span>
                      <span className="font-700 text-ink">{completed}</span>/{students.length}{" "}
                      submitted
                    </span>
                    {avg != null && (
                      <span>
                        class avg{" "}
                        <span
                          className="font-700"
                          style={{
                            color:
                              avg >= 0.65 ? "var(--band-mastered)" : "var(--band-weak)",
                          }}
                        >
                          {Math.round(avg * 100)}%
                        </span>
                      </span>
                    )}
                  </div>
                </div>
                <Link
                  href="/teacher/gradebook"
                  className="text-sm font-600 text-brand hover:text-brand-dark whitespace-nowrap"
                >
                  View in gradebook →
                </Link>
              </div>

              {/* completion bar */}
              <div className="mt-3 h-2 rounded-full bg-paper overflow-hidden">
                <div
                  className="h-full rounded-full bg-brand transition-all"
                  style={{ width: `${(completed / students.length) * 100}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {open && (
        <AssignModal
          onClose={() => setOpen(false)}
          onCreate={(a) => {
            addAssignment(a);
            setOpen(false);
          }}
          classId={klass.id}
          studentIds={students.map((s) => s.id)}
        />
      )}
    </div>
  );
}

function AssignModal({
  onClose,
  onCreate,
  classId,
  studentIds,
}: {
  onClose: () => void;
  onCreate: (a: Assignment) => void;
  classId: string;
  studentIds: string[];
}) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("Due Fri");
  const [picked, setPicked] = useState<Set<string>>(new Set());

  function toggle(id: string) {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function create() {
    const topicIds = Array.from(picked);
    if (topicIds.length === 0) return;
    const a: Assignment = {
      id: `a${Date.now()}`,
      classId,
      title: title.trim() || "Untitled assignment",
      topicIds,
      dueLabel: due,
      createdAt: Date.now(),
      results: Object.fromEntries(
        studentIds.map((id) => [id, { status: "assigned" as const, score: null }])
      ),
    };
    onCreate(a);
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/40 grid place-items-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-line sticky top-0 bg-white rounded-t-2xl">
          <h2 className="font-display text-xl font-700">Assign work</h2>
          <p className="text-sm text-ink-soft">
            Pick CED topics — students get AP-style questions for each.
          </p>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid md:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-sm font-600 text-ink">Title</span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Unit 2 Checkpoint"
                className="mt-1 w-full border border-line rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-brand"
              />
            </label>
            <label className="block">
              <span className="text-sm font-600 text-ink">Due</span>
              <select
                value={due}
                onChange={(e) => setDue(e.target.value)}
                className="mt-1 w-full border border-line rounded-xl px-3 py-2 text-sm bg-white focus:outline-none focus:border-brand"
              >
                {["Due today", "Due Fri", "Due Mon", "Due next week", "No due date"].map(
                  (d) => (
                    <option key={d}>{d}</option>
                  )
                )}
              </select>
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-600 text-ink">
                Topics ({picked.size} selected)
              </span>
              {picked.size > 0 && (
                <button
                  onClick={() => setPicked(new Set())}
                  className="text-xs text-ink-soft hover:text-brand"
                >
                  clear
                </button>
              )}
            </div>
            <div className="space-y-4">
              {UNITS.map((u) => (
                <div key={u.id}>
                  <div
                    className="text-xs font-700 mb-1.5"
                    style={{ color: `var(--unit-${u.color})` }}
                  >
                    Unit {u.num} · {u.title}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {u.topics.map((t) => {
                      const on = picked.has(t.id);
                      return (
                        <button
                          key={t.id}
                          onClick={() => toggle(t.id)}
                          className="font-mono text-[11px] px-2 py-1 rounded-lg border transition-colors"
                          style={
                            on
                              ? {
                                  background: `var(--unit-${u.color})`,
                                  borderColor: `var(--unit-${u.color})`,
                                  color: "white",
                                }
                              : { borderColor: "#E6E8F2", color: "#4A4E6B" }
                          }
                          title={t.title}
                        >
                          {t.num}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-line flex justify-end gap-3 sticky bottom-0 bg-white rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-600 text-ink-soft hover:bg-paper"
          >
            Cancel
          </button>
          <button
            onClick={create}
            disabled={picked.size === 0}
            className="px-5 py-2 rounded-xl text-sm font-600 text-white bg-brand hover:bg-brand-dark disabled:opacity-40 disabled:cursor-not-allowed shadow-pop"
          >
            Assign to {studentIds.length} students
          </button>
        </div>
      </div>
    </div>
  );
}
