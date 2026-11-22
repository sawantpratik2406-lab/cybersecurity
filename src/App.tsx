import { useEffect, useState } from 'react';
import { LessonsView } from './components/LessonsView';
import { OverviewHero } from './components/OverviewHero';
import { PasswordLabView } from './components/PasswordLabView';
import { PhishingLabView } from './components/PhishingLabView';
import { QuizView } from './components/QuizView';
import { ScoreReportView } from './components/ScoreReportView';
import { SecureCodingView } from './components/SecureCodingView';
import { TopNav } from './components/TopNav';
import { LESSONS } from './data/lessons';
import { PHISHING_SCENARIOS } from './data/phishingScenarios';
import { QUIZ_SCENARIOS } from './data/quizScenarios';
import type { LabTab, PhishingAttempt } from './types/lab';

interface StoredProgress {
  completedLessonIds: string[];
  phishingAttempts: Record<string, PhishingAttempt>;
  quizAnswers: Record<string, number>;
  passwordLabExplored: boolean;
}

const STORAGE_KEY = 'cipherguard_lab_progress_v1';

const DEFAULT_PROGRESS: StoredProgress = {
  completedLessonIds: [],
  phishingAttempts: {},
  quizAnswers: {},
  passwordLabExplored: false,
};

function loadProgress(): StoredProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<StoredProgress>;
    return {
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds
        : [],
      phishingAttempts:
        parsed.phishingAttempts && typeof parsed.phishingAttempts === 'object'
          ? parsed.phishingAttempts
          : {},
      quizAnswers:
        parsed.quizAnswers && typeof parsed.quizAnswers === 'object'
          ? parsed.quizAnswers
          : {},
      passwordLabExplored: Boolean(parsed.passwordLabExplored),
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<LabTab>('lessons');
  const [progress, setProgress] = useState<StoredProgress>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues in restricted browsers
    }
  }, [progress]);

  const handleToggleLessonComplete = (lessonId: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      return {
        ...prev,
        completedLessonIds: exists
          ? prev.completedLessonIds.filter((id) => id !== lessonId)
          : [...prev.completedLessonIds, lessonId],
      };
    });
  };

  const handleRecordPhishingAttempt = (scenarioId: string, attempt: PhishingAttempt) => {
    setProgress((prev) => ({
      ...prev,
      phishingAttempts: {
        ...prev.phishingAttempts,
        [scenarioId]: attempt,
      },
    }));
  };

  const handleClearPhishingAttempt = (scenarioId: string) => {
    setProgress((prev) => {
      const next = { ...prev.phishingAttempts };
      delete next[scenarioId];
      return {
        ...prev,
        phishingAttempts: next,
      };
    });
  };

  const handleSelectQuizAnswer = (scenarioId: string, optionIndex: number) => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: {
        ...prev.quizAnswers,
        [scenarioId]: optionIndex,
      },
    }));
  };

  const handleResetQuiz = () => {
    setProgress((prev) => ({
      ...prev,
      quizAnswers: {},
    }));
  };

  const handleMarkPasswordLabExplored = () => {
    setProgress((prev) =>
      prev.passwordLabExplored ? prev : { ...prev, passwordLabExplored: true },
    );
  };

  const handleResetAll = () => {
    setProgress(DEFAULT_PROGRESS);
  };

  // Summary metrics
  const lessonsPct = Math.round(
    (progress.completedLessonIds.length / LESSONS.length) * 100,
  );
  const phishingCompletedCount = Object.keys(progress.phishingAttempts).length;
  const phishingCorrectCount = Object.values(progress.phishingAttempts).filter(
    (a) => a.correctVerdict,
  ).length;
  const phishingScorePct =
    phishingCompletedCount > 0
      ? Math.round((phishingCorrectCount / PHISHING_SCENARIOS.length) * 100)
      : 0;

  const quizAnsweredCount = Object.keys(progress.quizAnswers).length;
  const quizCorrectCount = QUIZ_SCENARIOS.filter(
    (q) => progress.quizAnswers[q.id] === q.correctIndex,
  ).length;
  const quizScorePct =
    quizAnsweredCount > 0
      ? Math.round((quizCorrectCount / QUIZ_SCENARIOS.length) * 100)
      : 0;

  const overallScorePct = Math.round(
    lessonsPct * 0.25 +
      phishingScorePct * 0.35 +
      quizScorePct * 0.3 +
      (progress.passwordLabExplored ? 10 : 0),
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <TopNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="mx-auto max-w-[1200px] space-y-8 px-4 py-8 sm:px-6">
        {activeTab === 'lessons' && (
          <>
            <OverviewHero
              completedLessonsCount={progress.completedLessonIds.length}
              totalLessonsCount={LESSONS.length}
              phishingScorePct={phishingScorePct}
              phishingCompletedCount={phishingCompletedCount}
              phishingTotalCount={PHISHING_SCENARIOS.length}
              quizScorePct={quizScorePct}
              quizAnsweredCount={quizAnsweredCount}
              quizTotalCount={QUIZ_SCENARIOS.length}
              overallScorePct={overallScorePct}
              onNavigate={setActiveTab}
            />
            <LessonsView
              completedLessonIds={progress.completedLessonIds}
              onToggleLessonComplete={handleToggleLessonComplete}
            />
          </>
        )}

        {activeTab === 'phishing' && (
          <PhishingLabView
            attempts={progress.phishingAttempts}
            onRecordAttempt={handleRecordPhishingAttempt}
            onClearAttempt={handleClearPhishingAttempt}
          />
        )}

        {activeTab === 'quizzes' && (
          <QuizView
            answers={progress.quizAnswers}
            onSelectAnswer={handleSelectQuizAnswer}
            onResetQuiz={handleResetQuiz}
          />
        )}

        {activeTab === 'password' && (
          <PasswordLabView onMarkPasswordLabExplored={handleMarkPasswordLabExplored} />
        )}

        {activeTab === 'security' && <SecureCodingView />}

        {activeTab === 'report' && (
          <ScoreReportView
            completedLessonIds={progress.completedLessonIds}
            phishingAttempts={progress.phishingAttempts}
            quizAnswers={progress.quizAnswers}
            passwordLabExplored={progress.passwordLabExplored}
            onNavigate={setActiveTab}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      <footer className="no-print border-t border-[#E2E8F0] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-4 py-5 text-xs text-[#64748B] sm:px-6">
          <p>CipherGuard Lab · Beginner Cybersecurity Awareness &amp; Phishing Simulation</p>
          <p>Educational lab · Passwords tested in the workbench are never persisted</p>
        </div>
      </footer>
    </div>
  );
}
