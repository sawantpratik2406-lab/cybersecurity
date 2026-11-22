import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  evaluatePasswordStrength,
  generateRandomPassphrase,
} from '../utils/passwordStrength';

interface HashResult {
  algorithm: string;
  saltHex: string;
  hashHex: string;
  storageRecord: string;
  saltedSha256Hex: string;
  elapsedMs: number;
  inputLength: number;
}

interface PasswordLabViewProps {
  onMarkPasswordLabExplored: () => void;
}

export function PasswordLabView({ onMarkPasswordLabExplored }: PasswordLabViewProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [hashHistory, setHashHistory] = useState<HashResult[]>([]);
  const [hashLoading, setHashLoading] = useState(false);
  const [hashError, setHashError] = useState<string | null>(null);

  const [verifyCandidate, setVerifyCandidate] = useState('');
  const [verifyResult, setVerifyResult] = useState<{
    matched: boolean;
    verificationMethod: string;
  } | null>(null);
  const [verifyLoading, setVerifyLoading] = useState(false);

  const evaluation = evaluatePasswordStrength(password);

  const handlePasswordChange = (val: string) => {
    setPassword(val);
    if (val.length > 0) {
      onMarkPasswordLabExplored();
    }
  };

  const handleGeneratePassphrase = () => {
    const generated = generateRandomPassphrase();
    setPassword(generated);
    onMarkPasswordLabExplored();
  };

  const handleComputeSaltedHash = async () => {
    if (!password) return;
    setHashLoading(true);
    setHashError(null);
    setVerifyResult(null);

    try {
      const response = await fetch('/api/security/hash-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setHashError(data.error ?? 'Validation rejected input.');
      } else {
        setHashHistory((prev) => [data as HashResult, ...prev].slice(0, 2));
        onMarkPasswordLabExplored();
      }
    } catch {
      setHashError('Unable to reach hashing service.');
    } finally {
      setHashLoading(false);
    }
  };

  const handleVerifyCandidate = async () => {
    const latest = hashHistory[0];
    if (!latest || !verifyCandidate) return;
    setVerifyLoading(true);
    setHashError(null);
    try {
      const response = await fetch('/api/security/verify-demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate: verifyCandidate,
          saltHex: latest.saltHex,
          hashHex: latest.hashHex,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setHashError(data.error ?? 'Verification failed.');
      } else {
        setVerifyResult(data);
      }
    } catch {
      setHashError('Unable to reach verification service.');
    } finally {
      setVerifyLoading(false);
    }
  };

  let barColor = 'bg-[#DC2626]';
  let strengthTextColor = 'text-[#B91C1C]';
  if (evaluation.score >= 82) {
    barColor = 'bg-[#059669]';
    strengthTextColor = 'text-[#047857]';
  } else if (evaluation.score >= 65) {
    barColor = 'bg-[#0284C7]';
    strengthTextColor = 'text-[#0369A1]';
  } else if (evaluation.score >= 45) {
    barColor = 'bg-[#D97706]';
    strengthTextColor = 'text-[#B45309]';
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0F172A]">
          Password Strength &amp; Salted Hashing Workbench
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Evaluate password length, character variety, and weak patterns locally in browser memory—raw passwords are never stored or logged.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Strength Checker */}
        <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#0F172A]">
              In-Memory Strength Analyzer
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#047857]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>No raw password storage</span>
            </span>
          </div>

          <div className="space-y-2">
            <label htmlFor="pw-input" className="block text-xs font-medium text-[#475569]">
              Test Password or Passphrase (never enter your real banking or work password)
            </label>
            <div className="relative">
              <input
                id="pw-input"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => handlePasswordChange(e.target.value)}
                placeholder="Type a sample password or generate a passphrase..."
                autoComplete="off"
                spellCheck={false}
                className="min-h-[44px] w-full rounded-lg border border-[#CBD5E1] bg-white py-2.5 pr-12 pl-3.5 font-mono text-sm text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#0284C7] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute inset-y-0 right-1 my-1 flex w-10 items-center justify-center rounded-md text-[#64748B] hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleGeneratePassphrase}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0284C7] px-3 py-1.5 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#0369A1]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Generate 4-Word Passphrase</span>
              </button>

              <button
                type="button"
                onClick={() => handlePasswordChange('P@ssw0rd1!')}
                className="min-h-[36px] rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                Try Weak Example
              </button>

              <button
                type="button"
                onClick={() => handlePasswordChange('qwerty2026')}
                className="min-h-[36px] rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] whitespace-nowrap shrink-0 hover:bg-[#F8FAFC] hover:text-[#0F172A]"
              >
                Try Sequence Example
              </button>
            </div>
          </div>

          {/* Strength Meter */}
          <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
            <div className="flex items-baseline justify-between">
              <span className={`text-sm font-semibold ${strengthTextColor}`}>
                Rating: {evaluation.strengthLabel}
              </span>
              <span className="font-mono text-xs tabular-nums text-[#475569]">
                Score {evaluation.score}/100 · {evaluation.entropyBits} bits · {evaluation.length}{' '}
                chars
              </span>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className={`h-full transition-all duration-200 ${barColor}`}
                style={{ width: `${evaluation.score}%` }}
              />
            </div>

            <p className="text-xs text-[#475569]">
              Estimated offline crack resistance:{' '}
              <span className="font-semibold text-[#0F172A]">
                {evaluation.estimatedCrackTime}
              </span>
            </p>
          </div>

          {/* Criteria Checklist */}
          <div className="grid grid-cols-1 gap-2 border-t border-[#E2E8F0] pt-4 text-xs sm:grid-cols-2">
            {[
              { ok: evaluation.checks.minLength12, label: '12+ characters length' },
              { ok: evaluation.checks.hasLower, label: 'Lowercase letters (a–z)' },
              { ok: evaluation.checks.hasUpper, label: 'Uppercase letters (A–Z)' },
              { ok: evaluation.checks.hasNumber, label: 'Numbers (0–9)' },
              { ok: evaluation.checks.hasSymbol, label: 'Symbols or separators (!@#$ -)' },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2">
                {item.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" aria-hidden="true" />
                ) : (
                  <XCircle className="h-4 w-4 shrink-0 text-[#94A3B8]" aria-hidden="true" />
                )}
                <span className={item.ok ? 'text-[#0F172A]' : 'text-[#64748B]'}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>

          {/* Warnings & Suggestions */}
          {evaluation.warnings.length > 0 && (
            <div className="rounded-lg bg-[#FEF2F2] p-3.5 text-xs text-[#991B1B]">
              <p className="flex items-center gap-1.5 font-semibold">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Weak Pattern Detected</span>
              </p>
              <ul className="mt-1.5 space-y-1">
                {evaluation.warnings.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            </div>
          )}

          {evaluation.suggestions.length > 0 && (
            <div className="rounded-lg bg-[#F8FAFC] p-3.5 text-xs text-[#334155]">
              <p className="font-semibold text-[#0F172A]">How to improve</p>
              <ul className="mt-1.5 space-y-1">
                {evaluation.suggestions.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Right: Salted Hashing & Verification Demo */}
        <div className="space-y-5 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6">
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-[#0F172A]">
              Live Salted Hashing (scrypt) &amp; Verification
            </h3>
            <p className="text-xs leading-relaxed text-[#475569]">
              Click below twice with the same password to see how a fresh 16-byte random salt produces a completely different derived hash every time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!password || hashLoading}
              onClick={handleComputeSaltedHash}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>{hashLoading ? 'Hashing...' : 'Generate Salted scrypt Hash'}</span>
            </button>
          </div>

          {hashError && (
            <div className="rounded-lg bg-[#FEF2F2] p-3 text-xs text-[#991B1B]">{hashError}</div>
          )}

          {hashHistory.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-xs leading-relaxed text-[#64748B]">
              Enter any sample password on the left and click <strong>Generate Salted scrypt Hash</strong> to inspect the generated 128-bit salt, memory-hard scrypt output, and constant-time verification workflow.
            </div>
          ) : (
            <div className="space-y-4">
              {hashHistory.map((item, idx) => (
                <div
                  key={`${item.saltHex}-${idx}`}
                  className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#0F172A]">
                      {idx === 0 ? 'Latest Stored Record' : 'Previous Run (Compare Salts)'}
                    </span>
                    <span className="font-mono tabular-nums text-[#64748B]">
                      {item.algorithm} · {item.elapsedMs} ms
                    </span>
                  </div>

                  <div className="space-y-1 font-mono text-[11px] leading-relaxed break-all">
                    <p>
                      <span className="text-[#64748B]">Random Salt (16B): </span>
                      <span className="text-[#0369A1]">{item.saltHex}</span>
                    </p>
                    <p>
                      <span className="text-[#64748B]">scrypt Key (32B): </span>
                      <span className="text-[#0F172A]">{item.hashHex}</span>
                    </p>
                    <p>
                      <span className="text-[#64748B]">DB Format: </span>
                      <span className="text-[#334155]">{item.storageRecord}</span>
                    </p>
                  </div>
                </div>
              ))}

              {/* Constant-Time Verification Box */}
              <div className="space-y-3 border-t border-[#E2E8F0] pt-4">
                <p className="text-xs font-semibold text-[#0F172A]">
                  Test Constant-Time Login Verification
                </p>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={verifyCandidate}
                    onChange={(e) => setVerifyCandidate(e.target.value)}
                    placeholder="Re-type password to verify against latest hash..."
                    autoComplete="off"
                    className="min-h-[42px] flex-1 rounded-lg border border-[#CBD5E1] bg-white px-3.5 font-mono text-xs text-[#0F172A] placeholder:font-sans placeholder:text-[#94A3B8] focus:border-[#0284C7] focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!verifyCandidate || verifyLoading}
                    onClick={handleVerifyCandidate}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    <span>{verifyLoading ? 'Verifying...' : 'Verify Hash'}</span>
                  </button>
                </div>

                {verifyResult && (
                  <div
                    className={`rounded-lg p-3 text-xs ${
                      verifyResult.matched
                        ? 'bg-[#ECFDF5] text-[#065F46]'
                        : 'bg-[#FEF2F2] text-[#991B1B]'
                    }`}
                  >
                    <p className="font-semibold">
                      {verifyResult.matched
                        ? 'Match confirmed — candidate password matches stored scrypt hash'
                        : 'No match — candidate password does not match stored hash'}
                    </p>
                    <p className="mt-1 font-mono text-[11px]">{verifyResult.verificationMethod}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
