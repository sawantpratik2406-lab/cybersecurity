import { Award, Download, Printer, RotateCcw, ShieldCheck } from 'lucide-react';
import { LESSONS } from '../data/lessons';
import { PHISHING_SCENARIOS } from '../data/phishingScenarios';
import { QUIZ_SCENARIOS } from '../data/quizScenarios';
import type { LabTab, PhishingAttempt } from '../types/lab';

interface ScoreReportViewProps {
  completedLessonIds: string[];
  phishingAttempts: Record<string, PhishingAttempt>;
  quizAnswers: Record<string, number>;
  passwordLabExplored: boolean;
  onNavigate: (tab: LabTab) => void;
  onResetAll: () => void;
}

export function ScoreReportView({
  completedLessonIds,
  phishingAttempts,
  quizAnswers,
  passwordLabExplored,
  onNavigate,
  onResetAll,
}: ScoreReportViewProps) {
  const lessonsPct = Math.round((completedLessonIds.length / LESSONS.length) * 100);

  const phishingList = Object.values(phishingAttempts);
  const phishingCorrectCount = phishingList.filter((a) => a.correctVerdict).length;
  const phishingPct = Math.round((phishingCorrectCount / PHISHING_SCENARIOS.length) * 100);

  const quizCorrectCount = QUIZ_SCENARIOS.filter(
    (q) => quizAnswers[q.id] === q.correctIndex,
  ).length;
  const quizPct = Math.round((quizCorrectCount / QUIZ_SCENARIOS.length) * 100);

  const passwordPct = passwordLabExplored ? 100 : 0;

  const overallPct = Math.round(
    lessonsPct * 0.25 + phishingPct * 0.35 + quizPct * 0.3 + passwordPct * 0.1,
  );

  let readinessTier = 'Foundation Stage';
  if (overallPct >= 85) readinessTier = 'Security Champion';
  else if (overallPct >= 65) readinessTier = 'Proficient Defender';
  else if (overallPct >= 35) readinessTier = 'Developing Awareness';

  const missedQuizTopics = QUIZ_SCENARIOS.filter(
    (q) => typeof quizAnswers[q.id] === 'number' && quizAnswers[q.id] !== q.correctIndex,
  );
  const missedPhishing = PHISHING_SCENARIOS.filter(
    (p) => phishingAttempts[p.id] && !phishingAttempts[p.id].correctVerdict,
  );

  const handleExportJson = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      overallReadinessPct: overallPct,
      readinessTier,
      lessonsCompleted: `${completedLessonIds.length}/${LESSONS.length}`,
      phishingAccuracy: `${phishingCorrectCount}/${PHISHING_SCENARIOS.length}`,
      quizScore: `${quizCorrectCount}/${QUIZ_SCENARIOS.length}`,
      passwordLabCompleted: passwordLabExplored,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cipherguard-awareness-report.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#0F172A]">Awareness Score Report</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Summary of your progress across interactive lessons, phishing detection, scenario quizzes, and password hygiene.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2 text-xs font-medium text-[#0F172A] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC]"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Print Summary</span>
          </button>

          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#991B1B] whitespace-nowrap shrink-0 hover:bg-[#FEE2E2]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Progress</span>
          </button>
        </div>
      </div>

      {/* Overall Score Card */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-[#E2E8F0] bg-white p-6 md:grid-cols-12 md:p-8">
        <div className="flex flex-col justify-center gap-2 md:col-span-5">
          <p className="flex items-center gap-2 text-xs font-medium text-[#0284C7]">
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>{readinessTier}</span>
          </p>
          <p className="font-mono text-4xl font-bold tabular-nums text-[#0F172A]">
            {overallPct}%
          </p>
          <p className="text-sm text-[#475569]">
            Weighted readiness score across all four curriculum pillars.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:col-span-7">
          {[
            {
              label: 'Lessons Completed (25%)',
              value: `${completedLessonIds.length} / ${LESSONS.length}`,
              pct: lessonsPct,
              tab: 'lessons' as LabTab,
            },
            {
              label: 'Phishing Detection (35%)',
              value: `${phishingCorrectCount} / ${PHISHING_SCENARIOS.length}`,
              pct: phishingPct,
              tab: 'phishing' as LabTab,
            },
            {
              label: 'Scenario Quiz (30%)',
              value: `${quizCorrectCount} / ${QUIZ_SCENARIOS.length}`,
              pct: quizPct,
              tab: 'quizzes' as LabTab,
            },
            {
              label: 'Password & Hashing Lab (10%)',
              value: passwordLabExplored ? 'Completed' : 'Not tested yet',
              pct: passwordPct,
              tab: 'password' as LabTab,
            },
          ].map((pillar) => (
            <div key={pillar.label} className="rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#475569]">{pillar.label}</p>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#0F172A]">
                  {pillar.pct}%
                </span>
              </div>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#0F172A]">
                {pillar.value}
              </p>
              <button
                type="button"
                onClick={() => onNavigate(pillar.tab)}
                className="no-print mt-2 text-xs font-medium text-[#0284C7] hover:underline"
              >
                Open section
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendations & Weak-Spot Review */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
        <h3 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
          <ShieldCheck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
          <span>Personalized Focus Recommendations</span>
        </h3>

        <div className="mt-4 space-y-3 text-sm text-[#334155]">
          {completedLessonIds.length < LESSONS.length && (
            <p>
              • Complete the remaining {LESSONS.length - completedLessonIds.length} lesson modules in Weeks 1–4 to solidify foundational concepts.
            </p>
          )}

          {Object.keys(phishingAttempts).length < PHISHING_SCENARIOS.length && (
            <p>
              • Inspect the remaining{' '}
              {PHISHING_SCENARIOS.length - Object.keys(phishingAttempts).length} messages in the Phishing Lab—pay close attention to Reply-To mismatches and link destinations.
            </p>
          )}

          {missedPhishing.length > 0 && (
            <p>
              • Re-check missed phishing simulations:{' '}
              {missedPhishing.map((m) => m.title).join(', ')}.
            </p>
          )}

          {missedQuizTopics.length > 0 && (
            <p>
              • Review missed quiz topics:{' '}
              {missedQuizTopics.map((q) => `${q.topic} (${q.title})`).join('; ')}.
            </p>
          )}

          {!passwordLabExplored && (
            <p>
              • Try the Password Strength &amp; Salted Hashing Workbench to see how passphrases and per-user salts defend against cracking.
            </p>
          )}

          {overallPct >= 90 &&
            missedPhishing.length === 0 &&
            missedQuizTopics.length === 0 && (
              <p className="font-medium text-[#047857]">
                Excellent work—you have completed every lab module with high accuracy across phishing detection, scenario judgment, and password security.
              </p>
            )}
        </div>
      </div>
    </section>
  );
}
