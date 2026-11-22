import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const MAX_PASSWORD_LEN = 128;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidHex(value: unknown, expectedByteLength: number): value is string {
  return (
    typeof value === 'string' &&
    value.length === expectedByteLength * 2 &&
    /^[0-9a-f]+$/i.test(value)
  );
}

async function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Educational Password Hashing Endpoint (never logs or persists plaintext input)
  app.post('/api/security/hash-demo', (req: Request, res: Response) => {
    const body = req.body as { password?: unknown } | undefined;
    const password = body?.password;

    if (typeof password !== 'string') {
      res.status(400).json({ error: 'Input must be a UTF-8 string.' });
      return;
    }
    if (password.length < 1 || password.length > MAX_PASSWORD_LEN) {
      res.status(400).json({
        error: `Password length must be between 1 and ${MAX_PASSWORD_LEN} characters.`,
      });
      return;
    }
    if (/[\x00-\x1f\x7f]/.test(password)) {
      res.status(400).json({
        error: 'Control characters are rejected by input validation.',
      });
      return;
    }

    const start = performance.now();
    const salt = crypto.randomBytes(16);
    const derivedKey = crypto.scryptSync(password, salt, 32, SCRYPT_PARAMS);
    const elapsedMs = Number((performance.now() - start).toFixed(2));

    const fastComparisonHash = crypto
      .createHash('sha256')
      .update(salt)
      .update(password)
      .digest('hex');

    const saltHex = salt.toString('hex');
    const hashHex = derivedKey.toString('hex');

    res.json({
      algorithm: 'scrypt (N=16384, r=8, p=1, dkLen=32)',
      saltHex,
      hashHex,
      storageRecord: `scrypt$16384$8$1$${saltHex}$${hashHex}`,
      saltedSha256Hex: fastComparisonHash,
      elapsedMs,
      inputLength: password.length,
    });
  });

  // Constant-Time Verification Endpoint
  app.post('/api/security/verify-demo', (req: Request, res: Response) => {
    const body = req.body as {
      candidate?: unknown;
      saltHex?: unknown;
      hashHex?: unknown;
    } | undefined;

    const candidate = body?.candidate;
    const saltHex = body?.saltHex;
    const hashHex = body?.hashHex;

    if (typeof candidate !== 'string' || candidate.length < 1 || candidate.length > MAX_PASSWORD_LEN) {
      res.status(400).json({ error: 'Candidate password must be 1 to 128 characters.' });
      return;
    }
    if (!isValidHex(saltHex, 16) || !isValidHex(hashHex, 32)) {
      res.status(400).json({ error: 'Invalid salt or stored hash format.' });
      return;
    }

    const saltBuffer = Buffer.from(saltHex, 'hex');
    const storedHashBuffer = Buffer.from(hashHex, 'hex');
    const candidateHashBuffer = crypto.scryptSync(candidate, saltBuffer, 32, SCRYPT_PARAMS);

    const matched = crypto.timingSafeEqual(candidateHashBuffer, storedHashBuffer);

    res.json({
      matched,
      verificationMethod: 'crypto.timingSafeEqual (constant-time buffer comparison)',
    });
  });

  // Educational Input Validation & Output Encoding Sandbox
  app.post('/api/security/validate-input', (req: Request, res: Response) => {
    const body = req.body as { fieldType?: unknown; value?: unknown } | undefined;
    const fieldType = body?.fieldType;
    const rawValue = body?.value;

    if (fieldType !== 'username' && fieldType !== 'email' && fieldType !== 'comment') {
      res.status(400).json({ error: 'Unsupported fieldType. Use username, email, or comment.' });
      return;
    }
    if (typeof rawValue !== 'string') {
      res.status(400).json({ error: 'Value must be a string.' });
      return;
    }

    const trimmed = rawValue.trim();
    const issues: string[] = [];
    const rulesApplied: string[] = [
      'Type check (must be UTF-8 string)',
      'Trim leading/trailing whitespace',
      'Reject ASCII control characters (\\x00-\\x1F)',
      'HTML entity encoding on output preview',
    ];

    if (/[\x00-\x1f\x7f]/.test(rawValue)) {
      issues.push('Contains disallowed ASCII control or null-byte characters.');
    }

    const attackChecks: Array<{ pattern: RegExp; label: string }> = [
      { pattern: /<\s*script\b|javascript:|on\w+\s*=/i, label: 'Cross-Site Scripting (XSS) payload pattern detected.' },
      { pattern: /('|\b)(or|and)\b\s+\d+\s*=\s*\d+|union\s+select|--\s*$/i, label: 'SQL Injection (SQLi) syntax pattern detected.' },
      { pattern: /\.\.[\/\\]/, label: 'Path traversal sequence (../) detected.' },
    ];

    for (const check of attackChecks) {
      if (check.pattern.test(trimmed)) {
        issues.push(check.label);
      }
    }

    if (fieldType === 'username') {
      rulesApplied.push('Allowlist regex: ^[a-zA-Z0-9_-]{3,24}$');
      if (trimmed.length < 3 || trimmed.length > 24) {
        issues.push('Username must be 3 to 24 characters long.');
      } else if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
        issues.push('Username allows only letters, numbers, underscores, and hyphens.');
      }
    } else if (fieldType === 'email') {
      rulesApplied.push('Max length 120 chars & strict email structure check');
      if (trimmed.length === 0 || trimmed.length > 120) {
        issues.push('Email must be 1 to 120 characters long.');
      } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
        issues.push('Email does not match a valid standard address format.');
      }
    } else {
      rulesApplied.push('Max length 240 chars for user comments');
      if (trimmed.length === 0) {
        issues.push('Comment cannot be empty.');
      } else if (trimmed.length > 240) {
        issues.push('Comment exceeds maximum 240 character bound.');
      }
    }

    res.json({
      accepted: issues.length === 0,
      fieldType,
      characterCount: trimmed.length,
      issues,
      sanitizedOutput: escapeHtml(trimmed),
      rulesApplied,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CipherGuard Lab running at http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
