"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useApp, useActiveStudent } from "@/lib/store";
import { QuestionCard } from "@/components/QuestionCard";
import { CodeChip, Pill } from "@/components/Brand";
import { getTopic, getUnitForTopic } from "@/lib/ced";
import { generateQuestion, hasBespokeTemplate } from "@/lib/questions";
import { LESSONS } from "@/lib/lessons";
import { masteryScore, band, BAND_META } from "@/lib/mastery";
import type { Question } from "@/lib/types";

export default function PracticeSession() {
  const params = useParams();
  const topicId = String(params.skillId);
  const topic = getTopic(topicId);
  const unit = getUnitForTopic(topicId);
  const { recordAttempt } = useApp();
  const student = useActiveStudent();

  const [phase, setPhase] = useState<"lesson" | "practice">("lesson");
  const [question, setQuestion] = useState<Question | null>(null);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);

  const lesson = LESSONS[topicId];

  function startPractice() {
    setQuestion(generateQuestion(topicId));
    setPhase("practice");
  }
  function next() {
    setQuestion(generateQuestion(topicId));
  }

  const rec = student.mastery[topicId];
  const score = masteryScore(rec);
  const b = band(rec);

  if (!topic) {
    return <div className="p-8">Topic not found.</div>;
  }

  return (
    <div className="max-w-2xl mx-auto px-5 md:px-8 py-7">
      <Link href="/student/path" className="text-sm text-ink-soft hover:text-brand">
        ← Skill path
      </Link>

      <div className="flex items-center gap-3 mt-3 mb-1 flex-wrap">
        <CodeChip code={topic.num} accent={`var(--unit-${unit?.color})`} />
        <h1 className="font-display text-2xl font-700 text-ink">{topic.title}</h1>
      </div>
      <div className="flex items-center gap-2 mb-6">
        <span
          className="text-xs font-600 px-2 py-0.5 rounded-full"
          style={{ background: `${BAND_META[b].color}22`, color: BAND_META[b].color }}
        >
          {BAND_META[b].label} · {Math.round(score * 100)}%
        </span>
        {hasBespokeTemplate(topicId) ? (
          <Pill tone="brand">live template</Pill>
        ) : (
          <Pill tone="neutral">template in authoring</Pill>
        )}
      </div>

      {phase === "lesson" && (
        <div className="card p-6 pop-in">
          <div className="text-xs uppercase tracking-wider text-ink-soft font-600 mb-3">
            Highest-leverage idea
          </div>
          {lesson ? (
            <>
              <h2 className="font-display text-xl font-700 mb-3">{lesson.headline}</h2>
              <ul className="space-y-2.5 mb-5">
                {lesson.points.map((p, i) => (
                  <li key={i} className="flex gap-3 text-ink-soft">
                    <span className="text-brand font-700">{i + 1}</span>
                    <span className="text-[15px] leading-relaxed">{p}</span>
                  </li>
                ))}
              </ul>
              {lesson.watchFor && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800 mb-5">
                  <span className="font-600">Watch for: </span>
                  {lesson.watchFor}
                </div>
              )}
            </>
          ) : (
            <p className="text-ink-soft mb-5">
              A focused micro-lesson for this topic is being written. You can still practice
              AP-style questions now.
            </p>
          )}
          <button
            onClick={startPractice}
            className="bg-brand hover:bg-brand-dark text-white font-600 px-6 py-3 rounded-xl shadow-pop transition-colors"
          >
            Start practice →
          </button>
        </div>
      )}

      {phase === "practice" && question && (
        <>
          {/* progress */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-2 rounded-full bg-paper overflow-hidden">
              <div
                className="h-full bg-brand rounded-full transition-all"
                style={{ width: `${Math.min(100, (answered / 5) * 100)}%` }}
              />
            </div>
            <span className="text-sm font-mono text-ink-soft">
              {correctCount}/{answered}
            </span>
          </div>

          <QuestionCard
            question={question}
            onAnswered={(correct) => {
              recordAttempt(student.id, topicId, correct);
              setAnswered((a) => a + 1);
              if (correct) setCorrectCount((c) => c + 1);
            }}
            onNext={next}
          />

          <div className="mt-4 text-center">
            <Link href="/student/path" className="text-sm text-ink-soft hover:text-brand">
              Finish session
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
