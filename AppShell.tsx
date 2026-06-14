"use client";

import { useState } from "react";
import { useApp, useActiveStudent } from "@/lib/store";
import { PageHeader } from "@/components/AppShell";
import { QuestionCard } from "@/components/QuestionCard";
import { CodeChip } from "@/components/Brand";
import { getTopic, getUnitForTopic } from "@/lib/ced";
import { generateQuestion } from "@/lib/questions";
import { chooseNextTopic, accuracy, staleness } from "@/lib/mastery";
import type { Question } from "@/lib/types";

export default function TandemTrainer() {
  const { recordAttempt } = useApp();
  const student = useActiveStudent();

  const [active, setActive] = useState(false);
  const [question, setQuestion] = useState<Question | null>(null);
  const [pickTopic, setPickTopic] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [stats, setStats] = useState({ answered: 0, correct: 0 });

  // pick a fresh adaptive question
  function serve() {
    const pick = chooseNextTopic(student);
    setPickTopic(pick.topicId);
    setReason(pick.reason);
    setQuestion(generateQuestion(pick.topicId));
  }

  function start() {
    setActive(true);
    serve();
  }

  const topic = getTopic(pickTopic);
  const unit = getUnitForTopic(pickTopic);
  const rec = pickTopic ? student.mastery[pickTopic] : undefined;

  if (!active) {
    return (
      <div className="max-w-2xl mx-auto px-5 md:px-8 py-7">
        <PageHeader title="Tandem Trainer" subtitle="Differentiated practice tuned to you." />
        <div className="card p-8 text-center pop-in">
          <div className="text-5xl mb-4">✦</div>
          <h2 className="font-display text-2xl font-700 mb-3">Practice that meets you where you are</h2>
          <p className="text-ink-soft max-w-md mx-auto mb-2 leading-relaxed">
            The Trainer watches two things for every CED skill — how accurate you&apos;ve been and
            how long it&apos;s been since you practiced — and serves whatever will help you most
            right now. No two students get the same session.
          </p>
          <p className="text-sm text-ink-soft mb-6">
            It always tells you <span className="font-600 text-ink">why</span> it picked a skill.
          </p>
          <button
            onClick={start}
            className="bg-brand hover:bg-brand-dark text-white font-700 px-7 py-3.5 rounded-xl shadow-pop transition-colors"
          >
            Begin adaptive session
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-5 md:px-8 py-7">
      <PageHeader
        title="Tandem Trainer"
        subtitle="Each question is chosen for you in real time."
        right={
          <div className="card px-4 py-2 text-center">
            <div className="font-display text-xl font-700 text-brand">
              {stats.correct}/{stats.answered}
            </div>
            <div className="text-[11px] text-ink-soft">this session</div>
          </div>
        }
      />

      {/* Why this skill — transparency panel */}
      <div className="card p-4 mb-4 pop-in border-l-4" style={{ borderLeftColor: `var(--unit-${unit?.color})` }}>
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="text-xs uppercase tracking-wider text-ink-soft font-600">Why this one</span>
          <CodeChip code={topic?.num ?? ""} accent={`var(--unit-${unit?.color})`} />
          <span className="text-sm font-600 text-ink">{topic?.title}</span>
        </div>
        <p className="text-sm text-ink-soft">{reason}</p>
        <div className="flex gap-4 mt-2 text-xs text-ink-soft font-mono">
          <span>accuracy: {rec && rec.attempts ? `${Math.round(accuracy(rec) * 100)}%` : "new"}</span>
          <span>freshness: {rec ? `${Math.round((1 - staleness(rec)) * 100)}%` : "0%"}</span>
        </div>
      </div>

      {question && (
        <QuestionCard
          question={question}
          onAnswered={(correct) => {
            recordAttempt(student.id, pickTopic, correct);
            setStats((s) => ({ answered: s.answered + 1, correct: s.correct + (correct ? 1 : 0) }));
          }}
          onNext={serve}
        />
      )}
    </div>
  );
}
