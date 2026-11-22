import type { QuizScenario } from '../types/lab';

export const QUIZ_SCENARIOS: QuizScenario[] = [
  {
    id: 'quiz-1',
    topic: 'Physical & Social Engineering',
    title: 'Unlabeled USB Drive in the Parking Lot',
    scenarioText:
      'While walking into the office, you find a USB flash drive labeled "Q4 Bonus Spreadsheet" near the front entrance. What is the safest action?',
    options: [
      'Plug it into your work laptop to identify the owner and return it',
      'Plug it into an old offline personal computer first',
      'Leave it unplugged and hand it directly to IT Security so they can handle it safely',
      'Post a photo of the files on internal chat to ask whose drive it is',
    ],
    correctIndex: 2,
    explanation:
      'Attackers intentionally drop infected USB drives ("baiting") with enticing labels like "Bonus" or "Payroll" so employees plug them in, triggering malware or fake keyboard payloads.',
    takeaway: 'Never plug unknown USB storage into any personal or corporate device.',
  },
  {
    id: 'quiz-2',
    topic: 'Authentication & MFA',
    title: 'Repeated Unexpected MFA Prompts',
    scenarioText:
      'At 10:45 PM, your authenticator app buzzes six times in a row asking you to approve a sign-in from another city. You are not trying to log in. What should you do?',
    options: [
      'Approve one prompt so the notifications stop',
      'Deny the requests, immediately change your password, and alert IT Security',
      'Turn off Multi-Factor Authentication until morning',
      'Put your phone on silent and ignore it',
    ],
    correctIndex: 1,
    explanation:
      'This is an "MFA fatigue" attack, meaning an attacker already has your password and is spamming push notifications hoping you approve one by mistake.',
    takeaway: 'An unexpected MFA prompt means your password is compromised—deny and rotate it immediately.',
  },
  {
    id: 'quiz-3',
    topic: 'URLs & Transport Security',
    title: 'The Green Padlock Misconception',
    scenarioText:
      'You click a link in an email and notice the browser shows HTTPS and a padlock icon on the address "https://paypal.com.account-check-portal.net/signin". Does the padlock mean this is the real PayPal site?',
    options: [
      'Yes, HTTPS certificates are only issued to verified global banks and brands',
      'Yes, because "paypal.com" appears at the start of the address',
      'No—HTTPS only encrypts traffic to account-check-portal.net, which is an unrelated domain impersonating PayPal',
      'Only if you are using incognito mode',
    ],
    correctIndex: 2,
    explanation:
      'Free TLS/HTTPS certificates are available to anyone, including attackers. Always read the root domain just before the first single slash—here, "account-check-portal.net".',
    takeaway: 'HTTPS encrypts the connection, not the trustworthiness of the website owner.',
  },
  {
    id: 'quiz-4',
    topic: 'Password Hygiene',
    title: 'Password Reuse After a Third-Party Breach',
    scenarioText:
      'An online shopping site you used two years ago announces a password breach. You used the exact same email and password there as you do for your work email. What is the biggest risk?',
    options: [
      'Credential stuffing: attackers automatically test the leaked email/password pair on banking and corporate logins',
      'There is no risk if the shopping site used HTTPS',
      'Only your shopping history is exposed',
      'Changing your username fixes the risk without changing the password',
    ],
    correctIndex: 0,
    explanation:
      'Automated credential-stuffing bots replay leaked username/password combinations across thousands of high-value websites within hours of a breach.',
    takeaway: 'Use a unique password or passphrase for every single account.',
  },
  {
    id: 'quiz-5',
    topic: 'Vishing & One-Time Codes',
    title: 'Phone Call Requesting Your SMS Code',
    scenarioText:
      'Someone calling from what looks like your bank’s phone number says they detected fraud and asks you to read back the 6-digit verification code they just texted you to "cancel the charge". How should you respond?',
    options: [
      'Read the code quickly so they can stop the fraud',
      'Only read the first three digits to verify their identity',
      'Hang up immediately—never share one-time codes—and call the official number printed on the back of your card',
      'Ask them to email you instead',
    ],
    correctIndex: 2,
    explanation:
      'Caller ID can be spoofed easily. In reality, the scammer is trying to log into your bank or reset your password and needs your 6-digit MFA code to finish taking over the account.',
    takeaway: 'Legitimate support agents will never ask for your password or one-time MFA verification code.',
  },
  {
    id: 'quiz-6',
    topic: 'Malware & Attachments',
    title: 'Unexpected Invoice Attachment Format',
    scenarioText:
      'An unknown vendor emails you an urgent overdue invoice attached as "Invoice_4491.pdf.exe" (or a macro-enabled ".xlsm" requesting you click "Enable Content"). Why is this dangerous?',
    options: [
      'PDF files always carry viruses by default',
      'Double extensions like ".pdf.exe" disguise executable programs, and macros can run hidden malicious scripts',
      'Opening attachments only affects mobile phones',
      'It is safe as long as you preview it in a zip archive',
    ],
    correctIndex: 1,
    explanation:
      'Windows often hides known file extensions, making "Invoice.pdf.exe" look like a harmless PDF while actually running an executable program on your machine.',
    takeaway: 'Treat unexpected executable, HTML, archive, or macro-enabled attachments with extreme caution.',
  },
  {
    id: 'quiz-7',
    topic: 'Secure Coding: Password Storage',
    title: 'Why Plain SHA-256 Is Weak for Passwords',
    scenarioText:
      'A junior developer stores user passwords using a fast unsalted SHA-256 hash. Why do security standards require salted scrypt, bcrypt, or Argon2id instead?',
    options: [
      'SHA-256 can be reversed mathematically back into plaintext',
      'Unsalted SHA-256 lets attackers use precomputed rainbow tables and test billions of guesses per second on GPUs',
      'Salted scrypt makes passwords shorter in the database',
      'SHA-256 only works on numbers',
    ],
    correctIndex: 1,
    explanation:
      'SHA-256 is designed to be extremely fast, which helps attackers brute-force billions of passwords per second. Slow memory-hard KDFs like scrypt or Argon2id combined with unique random salts make cracking prohibitively expensive.',
    takeaway: 'Use salted, memory-hard password hashing (Argon2id or scrypt) with constant-time verification.',
  },
  {
    id: 'quiz-8',
    topic: 'Secure Coding: Input Validation',
    title: 'Stopping Cross-Site Scripting (XSS)',
    scenarioText:
      'A web app displays a user’s submitted profile bio directly inside raw HTML without escaping special characters. An attacker submits "<img src=x onerror=alert(1)>". What defense prevents this?',
    options: [
      'Checking only the maxlength attribute in the HTML form',
      'Validating input length/structure on the server and HTML-encoding untrusted text (escaping <, >, ", \') before rendering',
      'Storing the bio in uppercase letters',
      'Hiding the form behind a CSS modal',
    ],
    correctIndex: 1,
    explanation:
      'Combining strict server-side input validation with proper output encoding ensures injected characters like "<" and ">" are rendered harmlessly as literal text rather than executable markup.',
    takeaway: 'Validate untrusted input on the server and contextually encode data before rendering it.',
  },
];
