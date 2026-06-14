"use client";

import Link from "next/link";
import { useActiveStudent } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { CodeChip } from "@/components/Brand";
import { UNITS } from "@/lib/ced";
import { band, BAND_META, masteryScore } from "@/lib/mastery";
import { hasBespokeTemplate } from "@/lib/questions";

export default function SkillPath() {
  const student = useActiveStudent();

  return (
    <div className="max-w-3xl mx-auto px-5 md:px-8 py-7">
      <PageHeader
        title="Skill Path"
        subtitle="Work topic by topic through the AP Precalculus framework. Node color shows your mastery."
      />

      {/* legend */}
      <div className="card p-3 mb-6 flex flex-wrap gap-x-5 gap-y-2 justify-center">
        {(["unseen", "weak", "developing", "proficient", "mastered"] as const).map((b) => (
          <span key={b} className="flex items-center gap-2 text-xs text-ink-soft">
            <span className="w-3 h-3 rounded-full" style={{ background: BAND_META[b].color }} />
            {BAND_META[b].label}
          </span>
        ))}
      </div>

      {UNITS.map((unit) => (
        <section key={unit.id} className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-9 h-9 rounded-xl grid place-items-center font-display font-700 text-white"
              style={{ background: `var(--unit-${unit.color})` }}
            >
              {unit.num}
            </div>
            <div>
              <div className="font-display text-lg font-700 text-ink">{unit.title}</div>
              <div className="text-xs text-ink-soft">{unit.examWeight} of the AP exam · {unit.topics.length} topics</div>
            </div>
          </div>

          {/* winding path */}
          <div className="tandem-rail py-2">
            <div className="relative flex flex-col gap-3">
              {unit.topics.map((topic, i) => {
                const rec = student.mastery[topic.id];
                const b = band(rec);
                const score = masteryScore(rec);
                const side = i % 2 === 0 ? "left" : "right";
                const bespoke = hasBespokeTemplate(topic.id);
                return (
                  <div
                    key={topic.id}
                    className={`relative z-10 flex ${side === "left" ? "justify-start" : "justify-end"}`}
                  >
                    <Link
                      href={`/student/practice/${topic.id}`}
                      className="group flex items-center gap-3 max-w-[calc(50%+90px)]"
                      style={{ flexDirection: side === "left" ? "row" : "row-reverse" }}
                    >
                      {/* node */}
                      <span
                        className="shrink-0 w-14 h-14 rounded-2xl grid place-items-center text-white font-display font-700 shadow-card border-2 border-white transition-transform group-hover:scale-105"
                        style={{ background: BAND_META[b].color }}
                      >
                        {b === "mastered" ? "★" : `${Math.round(score * 100)}`}
                      </span>
                      {/* label card */}
                      <span
                        className="card px-3 py-2 group-hover:border-brand/40 transition-colors"
                        style={{ textAlign: side === "left" ? "left" : "right" }}
                      >
                        <span className="flex items-center gap-2" style={{ flexDirection: side === "left" ? "row" : "row-reverse" }}>
                          <CodeChip code={topic.num} accent={`var(--unit-${unit.color})`} />
                          {bespoke && (
                            <span className="text-[10px] font-600 text-brand bg-brand/10 px-1.5 py-0.5 rounded">
                              live
                            </span>
                          )}
                        </span>
                        <span className="block text-sm font-600 text-ink mt-0.5 leading-tight">
                          {topic.title}
                        </span>
                      </span>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
