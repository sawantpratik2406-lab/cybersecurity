import { useState } from 'react';
import { CheckCircle2, Circle, AlertTriangle, ShieldCheck } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import type { Lesson } from '../types/lab';

interface LessonsViewProps {
  completedLessonIds: string[];
  onToggleLessonComplete: (lessonId: string) => void;
}

const WEEKS: Array<{ week: 1 | 2 | 3 | 4; label: string; topic: string }> = [
  { week: 1, label: 'Week 1', topic: 'Phishing & Social Engineering' },
  { week: 2, label: 'Week 2', topic: 'Passwords & Hashing' },
  { week: 3, label: 'Week 3', topic: 'Links & Input Validation' },
  { week: 4, label: 'Week 4', topic: 'MFA & Response' },
];

export function LessonsView({
  completedLessonIds,
  onToggleLessonComplete,
}: LessonsViewProps) {
  const [selectedWeek, setSelectedWeek] = useState<1 | 2 | 3 | 4>(1);
  const weekLessons = LESSONS.filter((l) => l.week === selectedWeek);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(weekLessons[0].id);
  const [quickCheckAnswers, setQuickCheckAnswers] = useState<Record<string, number>>({});

  const activeLesson: Lesson =
    LESSONS.find((l) => l.id === selectedLessonId && l.week === selectedWeek) ??
    weekLessons[0];

  const handleSelectWeek = (week: 1 | 2 | 3 | 4) => {
    setSelectedWeek(week);
    const firstInWeek = LESSONS.find((l) => l.week === week);
    if (firstInWeek) {
      setSelectedLessonId(firstInWeek.id);
    }
  };

  const selectedAnswer = quickCheckAnswers[activeLesson.id];
  const hasAnswered = typeof selectedAnswer === 'number';
  const isAnswerCorrect = selectedAnswer === activeLesson.quickCheck.correctIndex;
  const isCompleted = completedLessonIds.includes(activeLesson.id);

  const handleQuickCheck = (optionIdx: number) => {
    setQuickCheckAnswers((prev) => ({ ...prev, [activeLesson.id]: optionIdx }));
    if (optionIdx === activeLesson.quickCheck.correctIndex && !isCompleted) {
      onToggleLessonComplete(activeLesson.id);
    }
  };

  return (
    <section className="space-y-6">
      {/* Week segmented control */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#0F172A]">4-Week Learning Modules</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Select a week and complete each concept quick-check to build foundational awareness.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Curriculum weeks"
          className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F1F5F9] p-1"
        >
          {WEEKS.map((w) => {
            const active = selectedWeek === w.week;
            return (
              <button
                key={w.week}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectWeek(w.week)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  active
                    ? 'bg-white text-[#0F172A] shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {w.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-zone lesson layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Module list */}
        <aside className="space-y-3 lg:col-span-4">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-4">
            <p className="text-xs font-medium text-[#475569]">
              {WEEKS.find((w) => w.week === selectedWeek)?.topic}
            </p>
            <div className="mt-3 divide-y divide-[#E2E8F0]">
              {weekLessons.map((lesson) => {
                const done = completedLessonIds.includes(lesson.id);
                const selected = lesson.id === activeLesson.id;
                return (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => setSelectedLessonId(lesson.id)}
                    className={`flex w-full items-start gap-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                      selected ? 'text-[#0284C7]' : 'text-[#0F172A] hover:text-[#0284C7]'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-[#059669]" aria-label="Completed" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#94A3B8]" aria-label="Not completed" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-snug">
                        {lesson.title}
                      </span>
                      <span className="mt-0.5 block text-xs text-[#64748B]">
                        {lesson.duration} · {done ? 'Completed' : 'In progress'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right: Active Lesson Content */}
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-8 lg:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#475569]">
                {activeLesson.weekTitle} · {activeLesson.duration}
              </p>
              <h3 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
                {activeLesson.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => onToggleLessonComplete(activeLesson.id)}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                isCompleted
                  ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#047857]'
                  : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>Completed</span>
                </>
              ) : (
                <>
                  <Circle className="h-4 w-4" aria-hidden="true" />
                  <span>Mark Complete</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-6 space-y-6">
            <p className="max-w-[70ch] text-base leading-relaxed text-[#334155]">
              {activeLesson.summary}
            </p>

            <div>
              <h4 className="text-sm font-semibold text-[#0F172A]">Core Security Principles</h4>
              <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#334155]">
                {activeLesson.keyPoints.map((point, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <span className="mt-1 font-mono text-xs font-semibold tabular-nums text-[#0284C7]">
                      0{index + 1}.
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Side-by-side comparison separated by hairline border */}
            <div className="grid grid-cols-1 gap-4 border-t border-[#E2E8F0] pt-6 md:grid-cols-2">
              <div className="space-y-1.5 rounded-lg bg-[#FEF2F2] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Risky Pattern ({activeLesson.exampleTitle})</span>
                </p>
                <p className="font-mono text-xs leading-relaxed break-all text-[#7F1D1D]">
                  {activeLesson.exampleBad}
                </p>
              </div>

              <div className="space-y-1.5 rounded-lg bg-[#ECFDF5] p-4">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Safe Pattern ({activeLesson.exampleTitle})</span>
                </p>
                <p className="font-mono text-xs leading-relaxed break-all text-[#065F46]">
                  {activeLesson.exampleGood}
                </p>
              </div>
            </div>

            {/* Interactive Quick Check */}
            <div className="border-t border-[#E2E8F0] pt-6">
              <p className="text-xs font-medium text-[#475569]">Concept Quick Check</p>
              <p className="mt-1 text-base font-medium text-[#0F172A]">
                {activeLesson.quickCheck.question}
              </p>

              <div className="mt-4 space-y-2">
                {activeLesson.quickCheck.options.map((opt, idx) => {
                  const chosen = selectedAnswer === idx;
                  const correctOption = idx === activeLesson.quickCheck.correctIndex;
                  let btnStyle =
                    'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]';

                  if (hasAnswered) {
                    if (correctOption) {
                      btnStyle = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
                    } else if (chosen) {
                      btnStyle = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleQuickCheck(idx)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${btnStyle}`}
                    >
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {hasAnswered && (
                <div
                  className={`mt-4 rounded-lg p-4 text-sm ${
                    isAnswerCorrect
                      ? 'bg-[#ECFDF5] text-[#065F46]'
                      : 'bg-[#FFFBEB] text-[#92400E]'
                  }`}
                >
                  <p className="font-semibold">
                    {isAnswerCorrect ? 'Correct — Lesson marked complete' : 'Review Explanation'}
                  </p>
                  <p className="mt-1 leading-relaxed">{activeLesson.quickCheck.explanation}</p>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
