import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Mail,
  MessageSquare,
  Paperclip,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { PHISHING_SCENARIOS } from '../data/phishingScenarios';
import type { PhishingAttempt, PhishingScenario } from '../types/lab';

interface PhishingLabViewProps {
  attempts: Record<string, PhishingAttempt>;
  onRecordAttempt: (scenarioId: string, attempt: PhishingAttempt) => void;
  onClearAttempt: (scenarioId: string) => void;
}

const FLAG_CATEGORIES = [
  'Sender Spoofing',
  'Urgency & Pressure',
  'Suspicious Link',
  'Attachment Risk',
  'Credential Request',
] as const;

export function PhishingLabView({
  attempts,
  onRecordAttempt,
  onClearAttempt,
}: PhishingLabViewProps) {
  const [selectedId, setSelectedId] = useState<string>(PHISHING_SCENARIOS[0].id);
  const [verdictDraft, setVerdictDraft] = useState<'phishing' | 'legitimate' | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [inspectedUrl, setInspectedUrl] = useState<string | null>(null);

  const scenario: PhishingScenario =
    PHISHING_SCENARIOS.find((s) => s.id === selectedId) ?? PHISHING_SCENARIOS[0];

  const submittedAttempt = attempts[scenario.id];

  const handleSelectScenario = (id: string) => {
    setSelectedId(id);
    setVerdictDraft(null);
    setSelectedCategories([]);
    setInspectedUrl(null);
  };

  const toggleCategory = (category: string) => {
    if (submittedAttempt) return;
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    );
  };

  const handleSubmit = () => {
    if (!verdictDraft) return;
    const expectedVerdict = scenario.isPhishing ? 'phishing' : 'legitimate';
    const correctVerdict = verdictDraft === expectedVerdict;

    const matchingClues = scenario.clues.filter((clue) =>
      selectedCategories.includes(clue.category),
    );

    onRecordAttempt(scenario.id, {
      verdict: verdictDraft,
      selectedClueIds: matchingClues.map((c) => c.id),
      correctVerdict,
      cluesFoundCount: matchingClues.length,
      totalCluesCount: scenario.clues.length,
    });
  };

  const handleRetryScenario = () => {
    onClearAttempt(scenario.id);
    setVerdictDraft(null);
    setSelectedCategories([]);
    setInspectedUrl(null);
  };

  const activeCategories = submittedAttempt
    ? Array.from(
        new Set(
          scenario.clues
            .filter((c) => submittedAttempt.selectedClueIds.includes(c.id))
            .map((c) => c.category),
        ),
      )
    : selectedCategories;

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[#0F172A]">Phishing Simulation Inbox</h2>
          <p className="mt-1 text-sm text-[#475569]">
            Inspect headers, preview hidden link destinations safely, identify red-flag categories, and classify each message.
          </p>
        </div>
        <p className="font-mono text-xs tabular-nums text-[#475569]">
          Completed {Object.keys(attempts).length} / {PHISHING_SCENARIOS.length}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Message Queue */}
        <aside className="rounded-xl border border-[#E2E8F0] bg-white p-4 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[#0F172A]">Simulation Queue</h3>
          <div className="mt-3 divide-y divide-[#E2E8F0]">
            {PHISHING_SCENARIOS.map((item) => {
              const attempt = attempts[item.id];
              const isSelected = item.id === scenario.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectScenario(item.id)}
                  className={`flex w-full items-start gap-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                    isSelected ? 'text-[#0284C7]' : 'text-[#0F172A] hover:text-[#0284C7]'
                  }`}
                >
                  <span className="mt-0.5 shrink-0 text-[#64748B]">
                    {item.channel === 'Email' ? (
                      <Mail className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.title}</span>
                    <span className="mt-0.5 block text-xs text-[#64748B]">
                      {item.channel} · {item.difficulty}
                      {attempt
                        ? attempt.correctVerdict
                          ? ' · Correct'
                          : ' · Needs review'
                        : ''}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Simulated Message & Decision Panel */}
        <div className="space-y-6 lg:col-span-8">
          {/* Simulated Message Canvas */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-medium text-[#64748B]">
                  {scenario.channel} Simulation · Received {scenario.receivedAt}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-[#0F172A]">{scenario.subject}</h3>
              </div>
              <span className="text-xs font-medium text-[#475569]">{scenario.difficulty}</span>
            </div>

            {/* Inspectable Headers */}
            <dl className="mt-4 grid grid-cols-1 gap-y-2 border-b border-[#E2E8F0] pb-4 text-xs sm:grid-cols-12">
              <dt className="font-medium text-[#64748B] sm:col-span-3">From</dt>
              <dd className="font-mono text-[#0F172A] sm:col-span-9 break-all">
                {scenario.senderName} &lt;{scenario.senderAddress}&gt;
              </dd>

              {scenario.replyTo && (
                <>
                  <dt className="font-medium text-[#64748B] sm:col-span-3">Reply-To</dt>
                  <dd className="font-mono text-[#0F172A] sm:col-span-9 break-all">
                    {scenario.replyTo}
                  </dd>
                </>
              )}

              <dt className="font-medium text-[#64748B] sm:col-span-3">Authentication</dt>
              <dd className="font-mono text-[#475569] sm:col-span-9">{scenario.authStatus}</dd>
            </dl>

            {/* Message Body */}
            <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#1E293B]">
              {scenario.bodyParagraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}

              {scenario.ctaText && scenario.ctaActualUrl && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => setInspectedUrl(scenario.ctaActualUrl ?? null)}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#0284C7]/40 bg-[#F0F9FF] px-4 py-2 text-sm font-medium text-[#0369A1] transition-colors hover:bg-[#E0F2FE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                  >
                    <span>{scenario.ctaText}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <p className="mt-1.5 text-xs text-[#64748B]">
                    Click the simulated link above to safely inspect its true destination without opening it.
                  </p>
                </div>
              )}

              {scenario.attachmentName && (
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      setInspectedUrl(
                        `Attachment preview: ${scenario.attachmentName} (Executable/HTML web form file)`,
                      )
                    }
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 font-mono text-xs text-[#0F172A] hover:bg-[#F1F5F9]"
                  >
                    <Paperclip className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                    <span>{scenario.attachmentName}</span>
                  </button>
                </div>
              )}
            </div>

            {inspectedUrl && (
              <div className="mt-4 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC] p-3.5">
                <p className="text-xs font-semibold text-[#0F172A]">Safe Destination Inspector</p>
                {scenario.ctaDisplayUrl && (
                  <p className="mt-1 font-mono text-xs text-[#475569] break-all">
                    Shown text: {scenario.ctaDisplayUrl}
                  </p>
                )}
                <p className="mt-1 font-mono text-xs font-medium text-[#0369A1] break-all">
                  Actual target: {inspectedUrl}
                </p>
              </div>
            )}
          </div>

          {/* Analyst Decision Form */}
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-6">
            <h4 className="text-base font-semibold text-[#0F172A]">Your Assessment</h4>

            <div className="mt-4 space-y-5">
              <div>
                <p className="text-xs font-medium text-[#475569]">
                  1. Classify this message
                </p>
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={Boolean(submittedAttempt)}
                    onClick={() => setVerdictDraft('phishing')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                      (submittedAttempt?.verdict ?? verdictDraft) === 'phishing'
                        ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                    <span>Phishing / Suspicious</span>
                  </button>

                  <button
                    type="button"
                    disabled={Boolean(submittedAttempt)}
                    onClick={() => setVerdictDraft('legitimate')}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                      (submittedAttempt?.verdict ?? verdictDraft) === 'legitimate'
                        ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                        : 'border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>Legitimate / Safe</span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-[#475569]">
                  2. Select any red flags you spotted (leave unchecked if legitimate)
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {FLAG_CATEGORIES.map((category) => {
                    const checked = activeCategories.includes(category);
                    return (
                      <button
                        key={category}
                        type="button"
                        disabled={Boolean(submittedAttempt)}
                        onClick={() => toggleCategory(category)}
                        className={`min-h-[40px] rounded-lg border px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                          checked
                            ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]'
                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              {!submittedAttempt ? (
                <button
                  type="button"
                  disabled={!verdictDraft}
                  onClick={handleSubmit}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0284C7] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                >
                  Check Analysis
                </button>
              ) : (
                <div className="space-y-4 border-t border-[#E2E8F0] pt-5">
                  <div
                    className={`rounded-lg p-4 ${
                      submittedAttempt.correctVerdict
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#FEF2F2] text-[#991B1B]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="flex items-center gap-2 text-sm font-semibold">
                        {submittedAttempt.correctVerdict ? (
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                        )}
                        <span>
                          {submittedAttempt.correctVerdict ? 'Accurate Verdict' : 'Incorrect Verdict'} —{' '}
                          {scenario.isPhishing ? 'This message is Phishing' : 'This message is Legitimate'}
                        </span>
                      </p>
                      {scenario.clues.length > 0 && (
                        <span className="font-mono text-xs tabular-nums">
                          Clues matched: {submittedAttempt.cluesFoundCount}/{submittedAttempt.totalCluesCount}
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-sm leading-relaxed">{scenario.verdictExplanation}</p>
                  </div>

                  {scenario.clues.length > 0 && (
                    <div className="space-y-2.5">
                      <h5 className="text-sm font-semibold text-[#0F172A]">
                        Red-Flag Breakdown
                      </h5>
                      <div className="divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
                        {scenario.clues.map((clue) => (
                          <div key={clue.id} className="p-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <p className="text-sm font-medium text-[#0F172A]">{clue.label}</p>
                              <span className="text-xs font-medium text-[#0284C7]">
                                {clue.category}
                              </span>
                            </div>
                            <p className="mt-1 font-mono text-xs text-[#64748B] break-all">
                              Evidence: {clue.snippet}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-[#334155]">
                              {clue.explanation}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#F8FAFC] p-3.5">
                    <p className="text-xs leading-relaxed text-[#334155]">
                      <strong className="font-semibold text-[#0F172A]">Recommended action: </strong>
                      {scenario.safeAction}
                    </p>
                    <button
                      type="button"
                      onClick={handleRetryScenario}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#0F172A] whitespace-nowrap shrink-0 hover:bg-[#F1F5F9]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Re-inspect</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
