import { useState } from 'react';
import { ArrowRight, Shield } from 'lucide-react';
import type { LabTab } from '../types/lab';

interface OverviewHeroProps {
  completedLessonsCount: number;
  totalLessonsCount: number;
  phishingScorePct: number;
  phishingCompletedCount: number;
  phishingTotalCount: number;
  quizScorePct: number;
  quizAnsweredCount: number;
  quizTotalCount: number;
  overallScorePct: number;
  onNavigate: (tab: LabTab) => void;
}

export function OverviewHero({
  completedLessonsCount,
  totalLessonsCount,
  phishingScorePct,
  phishingCompletedCount,
  phishingTotalCount,
  quizScorePct,
  quizAnsweredCount,
  quizTotalCount,
  overallScorePct,
  onNavigate,
}: OverviewHeroProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 items-stretch gap-6 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:grid-cols-12 lg:p-8">
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="space-y-3">
            <p className="text-xs font-medium text-[#475569]">
              4-Week Beginner Curriculum · Interactive Simulation &amp; Security Lab
            </p>
            <h1
              className="text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              Build practical cyber defense habits through hands-on analysis
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-[#475569]">
              Learn how to spot spoofed phishing emails, evaluate password strength without exposing secrets, test salted password hashing, and inspect server-side input validation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('phishing')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0369A1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <span>Open Phishing Lab</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('password')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white px-5 py-2.5 text-sm font-medium text-[#0F172A] whitespace-nowrap shrink-0 transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <span>Test Password Strength</span>
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] lg:col-span-5">
          {!imgError ? (
            <img
              src="/src/assets/images/hero_cyber_awareness_lab_1795339718916.jpg"
              alt="Isometric architectural illustration of cryptographic key and security shields"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-56 w-full object-cover lg:h-full"
            />
          ) : (
            <div className="flex h-56 w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F0F9FF] to-[#E2E8F0] p-6 text-center lg:h-full">
              <Shield className="h-10 w-10 text-[#0284C7]" aria-hidden="true" />
              <p className="text-sm font-medium text-[#0F172A]">CipherGuard Security Lab</p>
            </div>
          )}
        </div>
      </div>

      {/* Full-width 4-column progress strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#475569]">Lessons Completed</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
            {completedLessonsCount} / {totalLessonsCount}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">Weeks 1–4 fundamentals</p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#475569]">Phishing Simulation</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
            {phishingCompletedCount > 0 ? `${phishingScorePct}%` : '0%'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {phishingCompletedCount} of {phishingTotalCount} messages inspected
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#475569]">Scenario Quiz</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
            {quizAnsweredCount > 0 ? `${quizScorePct}%` : '0%'}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            {quizAnsweredCount} of {quizTotalCount} scenarios answered
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium text-[#475569]">Overall Readiness</p>
          <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0284C7]">
            {overallScorePct}%
          </p>
          <button
            type="button"
            onClick={() => onNavigate('report')}
            className="mt-1 text-xs font-medium text-[#0284C7] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            View full score report
          </button>
        </div>
      </div>
    </section>
  );
}
