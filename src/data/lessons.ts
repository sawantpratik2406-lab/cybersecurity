import type { Lesson } from '../types/lab';

export const LESSONS: Lesson[] = [
  {
    id: 'w1-l1',
    week: 1,
    weekTitle: 'Week 1: Phishing & Social Engineering',
    title: '01. Anatomy of a Phishing Message',
    duration: '6 min',
    summary:
      'Phishing attacks imitate trusted brands, coworkers, or delivery services to trick you into clicking a malicious link, opening a harmful attachment, or sharing credentials.',
    keyPoints: [
      'Inspect the actual email address domain after the @ symbol, not just the display name.',
      'Check for lookalike typosquatting domains such as rnicrosoft.com (r + n instead of m) or paypa1.com.',
      'Compare the Reply-To header against the From address—attackers often redirect replies to a personal inbox.',
      'Be skeptical of generic greetings ("Dear Valued Customer") paired with account-suspension threats.',
    ],
    exampleTitle: 'Sender Domain Comparison',
    exampleBad: 'From: "IT Support" <helpdesk@company-secure-login.net>',
    exampleGood: 'From: "IT Helpdesk" <helpdesk@northstar-corp.com>',
    quickCheck: {
      question:
        'You receive an email whose display name says "Payroll Department", but the address is payroll-update@workday-verify.co. What should you trust?',
      options: [
        'The display name, because email clients verify it',
        'The domain after the @ symbol, which shows an unfamiliar external domain',
        'The company logo inside the email body',
        'The signature at the bottom of the email',
      ],
      correctIndex: 1,
      explanation:
        'Anyone can set any display name or paste a logo into an email. Always inspect the exact domain name after the @ symbol.',
    },
  },
  {
    id: 'w1-l2',
    week: 1,
    weekTitle: 'Week 1: Phishing & Social Engineering',
    title: '02. Psychological Triggers: Urgency, Fear & Secrecy',
    duration: '5 min',
    summary:
      'Social engineers bypass careful thinking by creating artificial time pressure, authority intimidation, or secrecy so you act before verifying.',
    keyPoints: [
      'Artificial deadlines ("Act within 2 hours or lose access") discourage you from calling or checking with IT.',
      'Authority pressure ("I am in a board meeting, buy gift cards urgently") is a classic Business Email Compromise (BEC) tactic.',
      'Requests for secrecy ("Keep this confidential between us") aim to stop you from verifying with a colleague.',
      'Out-of-band verification—calling a known official phone number or messaging via your company directory—breaks the attack.',
    ],
    exampleTitle: 'Verification Habit',
    exampleBad: 'Replying directly to an urgent wire-transfer email from a "CEO" Gmail address.',
    exampleGood: 'Calling the colleague on their known internal extension or verified directory number to confirm.',
    quickCheck: {
      question:
        'A message claiming to be your manager asks you to purchase $500 in digital gift cards right away and not mention it to finance. What is the safest first step?',
      options: [
        'Reply to the email to ask which store to use',
        'Buy one card first to test if the request is real',
        'Verify the request through a separate trusted channel such as an internal phone call or Slack/Teams directory',
        'Forward the email to your personal inbox',
      ],
      correctIndex: 2,
      explanation:
        'Urgency combined with secrecy and unusual payment methods (like gift cards) is a hallmark of CEO impersonation. Verify out-of-band using a known trusted contact.',
    },
  },
  {
    id: 'w2-l1',
    week: 2,
    weekTitle: 'Week 2: Passwords, Entropy & Hashing',
    title: '03. Password Length, Entropy & Weak Patterns',
    duration: '7 min',
    summary:
      'Short complex passwords like "P@ssw0rd1!" are easier for modern cracking tools to guess than long random passphrases like "lantern-quartz-harbor-52".',
    keyPoints: [
      'Length adds exponential search space: every extra random character multiplies cracking effort.',
      'Predictable substitutions ("@" for "a", "0" for "o", trailing "123" or "2026!") are built into every cracking dictionary.',
      'Keyboard walks ("qwerty", "asdfgh") and repeated characters ("aaaa") drastically lower true entropy.',
      'Use unique passwords for every site via a reputable password manager so one breach cannot cascade.',
    ],
    exampleTitle: 'Passphrase vs Predictable Complexity',
    exampleBad: 'P@ssw0rd2026! (13 chars, dictionary word + predictable leetspeak + year)',
    exampleGood: 'copper-meadow-orbit-74 (22 chars, 4 unrelated words + numbers, unique per site)',
    quickCheck: {
      question:
        'Which password offers the strongest protection against automated dictionary and brute-force attacks?',
      options: [
        'Tricky12!',
        'P@$$w0rd!',
        'velvet-compass-river-89',
        'Qwerty2026',
      ],
      correctIndex: 2,
      explanation:
        'A 4-word random passphrase with extra digits creates high length and avoids predictable dictionary or keyboard patterns.',
    },
  },
  {
    id: 'w2-l2',
    week: 2,
    weekTitle: 'Week 2: Passwords, Entropy & Hashing',
    title: '04. How Applications Store Passwords Safely (Salting & Hashing)',
    duration: '7 min',
    summary:
      'Secure applications never store plaintext passwords or reversible encryption. Instead, they store a unique random salt paired with a slow, one-way cryptographic hash.',
    keyPoints: [
      'Hashing is one-way: you can verify a password by hashing the login attempt, but you cannot reverse a hash back into the password.',
      'A random per-user salt guarantees that two users with the same password produce completely different stored hashes, defeating rainbow tables.',
      'Slow, memory-hard algorithms like Argon2id, scrypt, or bcrypt deliberately take milliseconds to compute so attackers cannot test billions of guesses per second.',
      'Verification must use constant-time comparison (such as timingSafeEqual) to prevent timing side-channel leaks.',
    ],
    exampleTitle: 'Storage Comparison',
    exampleBad: 'users.password = "summer2026" or plain md5(password)',
    exampleGood: 'users.passwordHash = "scrypt$16384$8$1$<16-byte-random-salt>$<32-byte-derived-key>"',
    quickCheck: {
      question: 'Why do secure login systems add a unique random salt before hashing each password?',
      options: [
        'To encrypt the password so support staff can recover it later',
        'To ensure identical passwords produce different hashes and block precomputed lookup tables',
        'To shorten the password to 8 characters',
        'To make the login page load faster',
      ],
      correctIndex: 1,
      explanation:
        'A unique cryptographic salt ensures identical passwords hash to completely different outputs, neutralizing precomputed rainbow tables and hiding duplicate passwords.',
    },
  },
  {
    id: 'w3-l1',
    week: 3,
    weekTitle: 'Week 3: Safe Links, Domains & Input Validation',
    title: '05. Reading URLs & Understanding HTTPS',
    duration: '6 min',
    summary:
      'The padlock icon only means traffic between your browser and that server is encrypted—it does not prove the website is legitimate or owned by a trusted brand.',
    keyPoints: [
      'Read a URL from right to left before the first single slash: in https://login.microsoft.com.verify-account.net/auth, the real domain is verify-account.net.',
      'Phishing sites routinely obtain free HTTPS certificates so the browser shows a padlock.',
      'Always hover over links (or long-press on mobile) to inspect the real destination URL rather than trusting anchor text.',
      'When in doubt, ignore the email link and navigate using your own saved bookmark.',
    ],
    exampleTitle: 'Subdomain Trick',
    exampleBad: 'https://portal.yourbank.com.security-check.info/login (controlled by security-check.info)',
    exampleGood: 'https://portal.yourbank.com/login (controlled by yourbank.com)',
    quickCheck: {
      question:
        'Which organization actually owns the domain in https://accounts.google.com.signin-alert.org/verify ?',
      options: [
        'google.com',
        'accounts.google.com',
        'signin-alert.org',
        'verify.org',
      ],
      correctIndex: 2,
      explanation:
        'The registered domain sits immediately to the left of the first single slash ("/"). Here, "accounts.google.com" is merely a subdomain under "signin-alert.org".',
    },
  },
  {
    id: 'w3-l2',
    week: 3,
    weekTitle: 'Week 3: Safe Links, Domains & Input Validation',
    title: '06. Input Validation & Output Encoding Basics',
    duration: '7 min',
    summary:
      'Every form field, URL parameter, and API payload from a user is untrusted input until validated on the server with strict rules and safely encoded on output.',
    keyPoints: [
      'Prefer allowlists (accepting only known-safe characters like a-z, 0-9, _ and -) over blocklists that attackers can bypass.',
      'Enforce strict type and length limits on every input field on the server, never relying solely on HTML attributes.',
      'HTML-encode untrusted text before rendering it in a web page to stop Cross-Site Scripting (XSS) payloads like <script>.',
      'Use parameterized queries (prepared statements) instead of string concatenation to prevent SQL Injection (SQLi).',
    ],
    exampleTitle: 'Safe Output Handling',
    exampleBad: 'element.innerHTML = userComment; // Executes injected <script> or onerror= tags',
    exampleGood: 'Validate length/format on server + render as text content or escape HTML entities (&lt;, &gt;).',
    quickCheck: {
      question:
        'Why is relying only on browser-side JavaScript validation (or HTML maxlength) insufficient for security?',
      options: [
        'Browsers cannot run regular expressions',
        'Attackers can bypass the browser and send crafted requests directly to your server API',
        'JavaScript validation only works over HTTP',
        'HTML attributes automatically encrypt data',
      ],
      correctIndex: 1,
      explanation:
        'Client-side validation improves user experience, but attackers can send raw HTTP requests with curl or scripts. Security validation must always be enforced on the server.',
    },
  },
  {
    id: 'w4-l1',
    week: 4,
    weekTitle: 'Week 4: Account Defense & Incident Response',
    title: '07. Multi-Factor Authentication (MFA) & Push Fatigue',
    duration: '5 min',
    summary:
      'MFA adds a critical second barrier even if a password leaks, but attackers try "MFA fatigue" by spamming login prompts until a tired user taps Approve.',
    keyPoints: [
      'Phishing-resistant MFA (hardware security keys or passkeys) binds authentication to the real domain and blocks lookalike phishing sites.',
      'Authenticator apps (TOTP) or number-matching prompts are far stronger than SMS codes, which can be SIM-swapped.',
      'Never approve an unexpected MFA push notification—deny it and immediately change your password.',
      'Store backup recovery codes offline in a secure place so you do not get locked out if you lose a phone.',
    ],
    exampleTitle: 'Responding to Unexpected Prompts',
    exampleBad: 'Tapping "Approve" at 11:30 PM just to make repeated phone alerts stop.',
    exampleGood: 'Tapping "Deny / Report Fraud", rotating your password immediately, and alerting IT security.',
    quickCheck: {
      question:
        'You receive four MFA approval prompts on your phone while you are not trying to log in. What does this indicate?',
      options: [
        'Your phone needs a software update',
        'Someone likely already has your password and is trying to trick you into approving access',
        'Your internet connection is slow',
        'You should approve once so the system resets',
      ],
      correctIndex: 1,
      explanation:
        'Unexpected MFA prompts usually mean an attacker already possesses your password. Deny the prompt and change your password right away.',
    },
  },
  {
    id: 'w4-l2',
    week: 4,
    weekTitle: 'Week 4: Account Defense & Incident Response',
    title: '08. What to Do If You Clicked a Suspicious Link',
    duration: '5 min',
    summary:
      'Mistakes happen—speed and transparency limit damage. Knowing the right containment steps turns a potential breach into a minor incident.',
    keyPoints: [
      'Disconnect or close the suspicious page immediately without entering passwords, codes, or payment details.',
      'If you did enter credentials, change that password immediately from a clean device and revoke active sessions.',
      'Change any other accounts where that same password was reused, and enable MFA.',
      'Report the message to your IT/security team right away so they can block the sender and warn colleagues.',
    ],
    exampleTitle: 'Incident Response Priority',
    exampleBad: 'Deleting the email quietly and hoping nothing happens after typing your password.',
    exampleGood: 'Immediately changing the compromised password, revoking sessions, and reporting the incident to security.',
    quickCheck: {
      question:
        'You accidentally typed your work password into a phishing page before realizing the URL was fake. What is your top priority?',
      options: [
        'Delete your browser history and say nothing',
        'Immediately change your password on the real account, revoke active sessions, and notify IT security',
        'Wait 24 hours to see if anything unusual happens',
        'Reply to the phishing email asking them to delete your info',
      ],
      correctIndex: 1,
      explanation:
        'Fast password rotation, session revocation, and reporting allow security teams to lock down the account before attackers use the stolen credentials.',
    },
  },
];
