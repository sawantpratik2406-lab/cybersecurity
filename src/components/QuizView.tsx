import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { QUIZ_SCENARIOS } from '../data/quizScenarios';

interface QuizViewProps {
  answers: Record<string, number>;
  onSelectAnswer: (scenarioId: string, optionIndex: number) => void;
  onResetQuiz: () => void;
}

export function QuizView({ answers, onSelectAnswer, onResetQuiz }: QuizViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scenario = QUIZ_SCENARIOS[currentIndex];
  const chosenOption = answers[scenario.id];
  const hasAnswered = typeof chosenOption === 'number';
  const isCorrect = chosenOption === scenario.correctIndex;

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_SCENARIOS.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#0F172A]">Scenario Awareness Quiz</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Apply cybersecurity judgment to realistic workplace, authentication, and secure-coding situations.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <p className="font-mono text-xs tabular-nums text-[#475569]">
            Score: {correctCount} / {QUIZ_SCENARIOS.length} · Answered {answeredCount} /{' '}
            {QUIZ_SCENARIOS.length}
          </p>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetQuiz();
                setCurrentIndex(0);
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Quiz</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Scenario Navigator */}
        <aside className="rounded-xl border border-[#E2E8F0] bg-white p-4 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[#0F172A]">Scenarios</h3>
          <div className="mt-3 divide-y divide-[#E2E8F0]">
            {QUIZ_SCENARIOS.map((item, idx) => {
              const ans = answers[item.id];
              const answered = typeof ans === 'number';
              const right = ans === item.correctIndex;
              const active = idx === currentIndex;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`flex w-full items-start gap-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                    active ? 'text-[#0284C7]' : 'text-[#0F172A] hover:text-[#0284C7]'
                  }`}
                >
                  <span className="mt-0.5 font-mono text-xs tabular-nums text-[#64748B]">
                    0{idx + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-[#64748B]">
                      {item.topic}
                      {answered ? (right ? ' · Correct' : ' · Incorrect') : ''}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Question Workspace */}
        <article className="rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-8 lg:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-4">
            <span className="text-xs font-medium text-[#475569]">{scenario.topic}</span>
            <span className="font-mono text-xs tabular-nums text-[#64748B]">
              Scenario {currentIndex + 1} of {QUIZ_SCENARIOS.length}
            </span>
          </div>

          <h3 className="mt-5 text-xl font-semibold text-[#0F172A]">{scenario.title}</h3>
          <p className="mt-2 max-w-[70ch] text-base leading-relaxed text-[#334155]">
            {scenario.scenarioText}
          </p>

          <div className="mt-6 space-y-2.5">
            {scenario.options.map((option, idx) => {
              const isChosen = chosenOption === idx;
              const isRightOption = idx === scenario.correctIndex;
              let cardClass =
                'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]';

              if (hasAnswered) {
                if (isRightOption) {
                  cardClass = 'border-[#059669] bg-[#ECFDF5] text-[#065F46]';
                } else if (isChosen) {
                  cardClass = 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectAnswer(scenario.id, idx)}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${cardClass}`}
                >
                  <span>{option}</span>
                  {hasAnswered && isRightOption && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" aria-label="Correct option" />
                  )}
                  {hasAnswered && isChosen && !isRightOption && (
                    <XCircle className="h-4 w-4 shrink-0 text-[#DC2626]" aria-label="Incorrect option" />
                  )}
                </button>
              );
            })}
          </div>

          {hasAnswered && (
            <div
              className={`mt-6 rounded-lg p-4 text-sm ${
                isCorrect ? 'bg-[#ECFDF5] text-[#065F46]' : 'bg-[#FFFBEB] text-[#92400E]'
              }`}
            >
              <p className="font-semibold">
                {isCorrect ? 'Correct choice' : 'Not quite — review the principle'}
              </p>
              <p className="mt-1 leading-relaxed">{scenario.explanation}</p>
              <p className="mt-2 font-medium">Key takeaway: {scenario.takeaway}</p>
            </div>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-[#E2E8F0] pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              disabled={currentIndex === QUIZ_SCENARIOS.length - 1}
              onClick={() =>
                setCurrentIndex((i) => Math.min(QUIZ_SCENARIOS.length - 1, i + 1))
              }
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next Scenario</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
