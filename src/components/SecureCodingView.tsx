import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Code2, ShieldCheck } from 'lucide-react';

interface ValidationResponse {
  accepted: boolean;
  fieldType: string;
  characterCount: number;
  issues: string[];
  sanitizedOutput: string;
  rulesApplied: string[];
}

export function SecureCodingView() {
  const [fieldType, setFieldType] = useState<'username' | 'email' | 'comment'>('username');
  const [inputValue, setInputValue] = useState('alex_rivera');
  const [result, setResult] = useState<ValidationResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const runValidation = async (
    nextField: 'username' | 'email' | 'comment' = fieldType,
    nextVal: string = inputValue,
  ) => {
    setLoading(true);
    try {
      const response = await fetch('/api/security/validate-input', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fieldType: nextField, value: nextVal }),
      });
      if (response.ok) {
        const data = (await response.json()) as ValidationResponse;
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (
    nextField: 'username' | 'email' | 'comment',
    nextVal: string,
  ) => {
    setFieldType(nextField);
    setInputValue(nextVal);
    void runValidation(nextField, nextVal);
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#0F172A]">
          Secure Coding Notes &amp; Input Validation Sandbox
        </h2>
        <p className="mt-1 text-sm text-[#475569]">
          Test how server-side allowlist validation, length bounds, and HTML entity encoding defend against injection payloads.
        </p>
      </div>

      {/* Interactive Input Validation Sandbox */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6">
          <h3 className="text-base font-semibold text-[#0F172A]">
            Live Server-Side Input Validator
          </h3>

          <div className="flex flex-wrap gap-2">
            {(['username', 'email', 'comment'] as const).map((ft) => (
              <button
                key={ft}
                type="button"
                onClick={() => setFieldType(ft)}
                className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors ${
                  fieldType === ft
                    ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]'
                    : 'border-[#E2E8F0] bg-white text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {ft}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <label htmlFor="validator-input" className="block text-xs font-medium text-[#475569]">
              Untrusted User Input
            </label>
            <textarea
              id="validator-input"
              rows={3}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full rounded-lg border border-[#CBD5E1] bg-white p-3 font-mono text-xs text-[#0F172A] focus:border-[#0284C7] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={() => void runValidation()}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0284C7] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#0369A1]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{loading ? 'Validating...' : 'Validate on Server'}</span>
            </button>

            <button
              type="button"
              onClick={() => applyPreset('username', '<script>alert(1)</script>')}
              className="min-h-[36px] rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              Test XSS Payload
            </button>

            <button
              type="button"
              onClick={() => applyPreset('email', "admin' OR 1=1 --")}
              className="min-h-[36px] rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              Test SQLi Payload
            </button>

            <button
              type="button"
              onClick={() => applyPreset('comment', 'Hello <team> — please review our MFA checklist!')}
              className="min-h-[36px] rounded-lg border border-[#E2E8F0] px-3 py-1.5 text-xs font-medium text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
            >
              Test Safe Comment
            </button>
          </div>
        </div>

        {/* Validation Result */}
        <div className="space-y-4 rounded-xl border border-[#E2E8F0] bg-white p-6 lg:col-span-6">
          <h3 className="text-base font-semibold text-[#0F172A]">Validation &amp; Encoding Output</h3>

          {!result ? (
            <div className="rounded-lg border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-5 text-xs leading-relaxed text-[#64748B]">
              Click <strong>Validate on Server</strong> or pick one of the test payloads to inspect how the Express API enforces allowlists, rejects injection signatures, and HTML-escapes output.
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className={`rounded-lg p-4 text-xs ${
                  result.accepted
                    ? 'bg-[#ECFDF5] text-[#065F46]'
                    : 'bg-[#FEF2F2] text-[#991B1B]'
                }`}
              >
                <p className="flex items-center gap-2 font-semibold">
                  {result.accepted ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>
                    {result.accepted ? 'Accepted by server rules' : 'Rejected by server validation'}
                  </span>
                </p>

                {result.issues.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {result.issues.map((issue, idx) => (
                      <li key={idx}>• {issue}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#475569]">
                  HTML-Entity Encoded Preview (safe for rendering)
                </p>
                <pre className="overflow-x-auto rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 font-mono text-xs text-[#0F172A]">
                  {result.sanitizedOutput || '(empty)'}
                </pre>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-[#475569]">Rules Evaluated</p>
                <ul className="space-y-1 text-xs text-[#334155]">
                  {result.rulesApplied.map((rule, idx) => (
                    <li key={idx} className="font-mono text-[11px]">
                      • {rule}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Secure Coding Architecture & Implementation Notes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <Code2 className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            <h3 className="text-base font-semibold">1. Password Hashing &amp; Zero-Storage Design</h3>
          </div>
          <p className="text-sm leading-relaxed text-[#334155]">
            In the Password Lab, real-time strength scoring runs entirely in browser memory and never writes passwords to <code className="font-mono text-xs">localStorage</code> or server logs. When you trigger the hashing demo, the Express server generates a unique 16-byte cryptographic salt via <code className="font-mono text-xs">crypto.randomBytes(16)</code> and derives a 32-byte key with memory-hard <code className="font-mono text-xs">crypto.scryptSync</code> (<code className="font-mono text-xs">N=16384, r=8, p=1</code>).
          </p>
          <p className="text-sm leading-relaxed text-[#334155]">
            During verification, the server re-computes the derived key using the stored salt and compares buffers with <code className="font-mono text-xs">crypto.timingSafeEqual</code>, preventing timing side-channel leaks.
          </p>
        </article>

        <article className="space-y-3 rounded-xl border border-[#E2E8F0] bg-white p-6">
          <div className="flex items-center gap-2 text-[#0F172A]">
            <ShieldCheck className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
            <h3 className="text-base font-semibold">2. Input Validation &amp; Safe Link Handling</h3>
          </div>
          <p className="text-sm leading-relaxed text-[#334155]">
            All API endpoints enforce strict JSON payload size limits (<code className="font-mono text-xs">16kb</code>), explicit type checks, character length bounds, control-character rejection, and allowlist regular expressions (such as <code className="font-mono text-xs">^[a-zA-Z0-9_-]{'{3,24}'}$</code> for usernames).
          </p>
          <p className="text-sm leading-relaxed text-[#334155]">
            Phishing simulation links never execute navigation—clicking any simulated CTA displays its true destination URL safely inside an isolated inspector panel, while React renders untrusted text with automatic DOM escaping.
          </p>
        </article>
      </div>
    </section>
  );
}
