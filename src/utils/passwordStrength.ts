import type { PasswordEvaluation } from '../types/lab';

const COMMON_WEAK_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  '123456',
  '12345678',
  '123456789',
  '1234567890',
  'qwerty',
  'qwerty123',
  'letmein',
  'admin',
  'admin123',
  'welcome',
  'iloveyou',
  'monkey',
  'dragon',
  'baseball',
  'football',
  'abc123',
  'passw0rd',
  'p@ssw0rd',
  'trustno1',
  'sunshine',
  'princess',
  'changeme',
]);

const KEYBOARD_PATTERNS = ['qwerty', 'asdfgh', 'zxcvbn', 'qazwsx', '12345', '23456', '34567', '45678', '56789', '98765', '09876'];

function normalizeLeet(input: string): string {
  return input
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/3/g, 'e')
    .replace(/1/g, 'i')
    .replace(/!/g, 'i')
    .replace(/0/g, 'o')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/7/g, 't');
}

export function evaluatePasswordStrength(password: string): PasswordEvaluation {
  const length = password.length;
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSymbol = /[^a-zA-Z0-9]/.test(password);

  if (length === 0) {
    return {
      length: 0,
      score: 0,
      strengthLabel: 'Very Weak',
      entropyBits: 0,
      estimatedCrackTime: 'Instant',
      checks: {
        minLength12: false,
        hasLower: false,
        hasUpper: false,
        hasNumber: false,
        hasSymbol: false,
      },
      warnings: [],
      suggestions: ['Enter a password or passphrase above to inspect its strength in memory.'],
    };
  }

  let poolSize = 0;
  if (hasLower) poolSize += 26;
  if (hasUpper) poolSize += 26;
  if (hasNumber) poolSize += 10;
  if (hasSymbol) poolSize += 32;
  if (poolSize === 0) poolSize = 26;

  // Estimate entropy with penalty for repeated characters
  const uniqueChars = new Set(password).size;
  const uniquenessRatio = uniqueChars / length;
  let entropyBits = Math.round(length * Math.log2(poolSize) * (0.55 + 0.45 * uniquenessRatio));

  const warnings: string[] = [];
  const suggestions: string[] = [];
  const lower = password.toLowerCase();
  const normalized = normalizeLeet(password);

  if (COMMON_WEAK_PASSWORDS.has(lower) || COMMON_WEAK_PASSWORDS.has(normalized)) {
    warnings.push('Matches a widely breached common password or predictable leetspeak variant.');
    entropyBits = Math.min(entropyBits, 18);
  }

  for (const seq of KEYBOARD_PATTERNS) {
    if (lower.includes(seq)) {
      warnings.push(`Contains a predictable sequence ("${seq}") found in cracking dictionaries.`);
      entropyBits = Math.max(8, entropyBits - 18);
      break;
    }
  }

  if (/(.)\1\1/.test(password)) {
    warnings.push('Contains 3 or more repeated consecutive characters.');
    entropyBits = Math.max(8, entropyBits - 10);
  }

  if (/(19\d\d|20[0-3]\d)/.test(password)) {
    warnings.push('Contains a 4-digit year pattern, which cracking rules test early.');
    entropyBits = Math.max(10, entropyBits - 8);
  }

  if (length < 8) {
    warnings.push('Under 8 characters—short passwords can be brute-forced rapidly.');
  } else if (length < 12) {
    suggestions.push('Increase length to at least 12–16 characters (or use a 4-word passphrase).');
  }

  if (!hasUpper || !hasLower) {
    suggestions.push('Mix both uppercase and lowercase letters.');
  }
  if (!hasNumber) {
    suggestions.push('Include at least one number in a non-predictable position.');
  }
  if (!hasSymbol) {
    suggestions.push('Add a symbol or separator (like "-" or "!") between words.');
  }
  if (warnings.length > 0) {
    suggestions.push('Avoid common words, years, keyboard walks, and leetspeak substitutions.');
  }

  // Convert entropy bits into 0-100 score
  let score = Math.min(100, Math.round((entropyBits / 92) * 100));
  if (warnings.length > 0 && score > 55) {
    score = 55;
  }
  if (length < 8) {
    score = Math.min(score, 30);
  }

  let strengthLabel: PasswordEvaluation['strengthLabel'] = 'Very Weak';
  if (score >= 82) strengthLabel = 'Very Strong';
  else if (score >= 65) strengthLabel = 'Strong';
  else if (score >= 45) strengthLabel = 'Fair';
  else if (score >= 25) strengthLabel = 'Weak';

  let estimatedCrackTime = 'Less than 1 second';
  if (entropyBits >= 85) estimatedCrackTime = 'Centuries (offline GPU cluster)';
  else if (entropyBits >= 68) estimatedCrackTime = 'Years to decades';
  else if (entropyBits >= 52) estimatedCrackTime = 'Months to years';
  else if (entropyBits >= 38) estimatedCrackTime = 'Hours to days';
  else if (entropyBits >= 24) estimatedCrackTime = 'Minutes';

  return {
    length,
    score,
    strengthLabel,
    entropyBits,
    estimatedCrackTime,
    checks: {
      minLength12: length >= 12,
      hasLower,
      hasUpper,
      hasNumber,
      hasSymbol,
    },
    warnings,
    suggestions: suggestions.slice(0, 4),
  };
}

const WORD_LIST = [
  'amber', 'anchor', 'breeze', 'cedar', 'cobalt', 'compass', 'copper', 'crest',
  'delta', 'falcon', 'forest', 'granite', 'harbor', 'horizon', 'lantern', 'marble',
  'meadow', 'nebula', 'north', 'obsidian', 'orbit', 'pebble', 'prairie', 'quartz',
  'river', 'summit', 'timber', 'valley', 'velvet', 'voyage', 'willow', 'zenith',
];

export function generateRandomPassphrase(): string {
  const bytes = new Uint32Array(5);
  crypto.getRandomValues(bytes);
  const words = Array.from({ length: 4 }, (_, i) => WORD_LIST[bytes[i] % WORD_LIST.length]);
  const num = (bytes[4] % 90) + 10;
  return `${words.join('-')}-${num}`;
}
