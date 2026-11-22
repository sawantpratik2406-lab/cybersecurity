import type { PhishingScenario } from '../types/lab';

export const PHISHING_SCENARIOS: PhishingScenario[] = [
  {
    id: 'phish-m365',
    channel: 'Email',
    title: 'Account Password Expiration Notice',
    difficulty: 'Beginner',
    isPhishing: true,
    senderName: 'Microsoft 365 Security Team',
    senderAddress: 'security-alert@rnicrosoft-support.com',
    replyTo: 'verify-helpdesk@mail-box-recovery.net',
    authStatus: 'SPF Fail · Unverified external sender',
    receivedAt: 'Today, 09:14 AM',
    subject: 'URGENT: Your corporate password expires in 2 hours',
    bodyParagraphs: [
      'Dear User,',
      'Our automated security system detected that your Microsoft 365 password is scheduled to expire in 2 hours. Failure to verify your credentials immediately will result in permanent mailbox suspension.',
      'Click the verification portal below to keep your current password and prevent service interruption.',
    ],
    ctaText: 'Verify Account Now',
    ctaDisplayUrl: 'https://login.microsoftonline.com/verify',
    ctaActualUrl: 'http://login-verify-office.net/auth/session?id=8841',
    clues: [
      {
        id: 'm365-domain',
        label: 'Lookalike domain (rnicrosoft-support.com)',
        category: 'Sender Spoofing',
        snippet: 'security-alert@rnicrosoft-support.com',
        explanation:
          'Uses "r" + "n" to imitate "m" in Microsoft—a classic typosquatting technique.',
      },
      {
        id: 'm365-reply',
        label: 'Mismatched Reply-To address',
        category: 'Sender Spoofing',
        snippet: 'verify-helpdesk@mail-box-recovery.net',
        explanation:
          'Replies are routed to an unrelated third-party domain rather than microsoft.com or your organization.',
      },
      {
        id: 'm365-urgency',
        label: 'Threatening 2-hour lockout deadline',
        category: 'Urgency & Pressure',
        snippet: 'expires in 2 hours ... permanent mailbox suspension',
        explanation:
          'Creates panic so you click quickly instead of checking with IT support.',
      },
      {
        id: 'm365-link',
        label: 'Deceptive link destination (HTTP external URL)',
        category: 'Suspicious Link',
        snippet: 'http://login-verify-office.net/auth/session?id=8841',
        explanation:
          'The visible text claims login.microsoftonline.com, but the actual URL points to an unencrypted HTTP phishing server.',
      },
    ],
    verdictExplanation:
      'This is a classic credential-harvesting phishing email. Four red flags appear together: a lookalike "rnicrosoft" sender domain, an unrelated Reply-To address, artificial 2-hour suspension panic, and a disguised HTTP destination link.',
    safeAction:
      'Do not click the button. Open a browser manually and go to your organization’s known portal or report the email to IT.',
  },
  {
    id: 'legit-it-mfa',
    channel: 'Email',
    title: 'Quarterly MFA Recovery Check Reminder',
    difficulty: 'Beginner',
    isPhishing: false,
    senderName: 'Northstar IT Helpdesk',
    senderAddress: 'it-helpdesk@northstar-corp.com',
    replyTo: 'it-helpdesk@northstar-corp.com',
    authStatus: 'SPF Pass · DKIM Signed (northstar-corp.com)',
    receivedAt: 'Yesterday, 02:30 PM',
    subject: 'Reminder: Review your MFA backup options this month',
    bodyParagraphs: [
      'Hello Alex,',
      'As part of our quarterly security hygiene check, please take two minutes this month to confirm your Multi-Factor Authentication backup phone or hardware key is up to date.',
      'To review your settings, open your saved company intranet bookmark and go to Account Settings > Security. We will never ask for your password or one-time codes by email.',
    ],
    clues: [],
    verdictExplanation:
      'This message is legitimate. The sender and Reply-To both use the verified internal domain (northstar-corp.com) with passing SPF/DKIM authentication, addresses the recipient by name, imposes no urgent threat, and instructs the user to navigate via their own bookmark rather than clicking a login link.',
    safeAction:
      'Follow the instruction safely by opening your own saved company bookmark instead of relying on email links.',
  },
  {
    id: 'phish-ceo-bec',
    channel: 'Email',
    title: 'Confidential Gift Card Request from Executive',
    difficulty: 'Beginner',
    isPhishing: true,
    senderName: 'Elena Vance (CEO)',
    senderAddress: 'elena.vance.exec@gmail.com',
    replyTo: 'elena.vance.exec@gmail.com',
    authStatus: 'External Gmail · Domain mismatch with company',
    receivedAt: 'Today, 11:42 AM',
    subject: 'Quick favor — please keep confidential',
    bodyParagraphs: [
      'Hi,',
      'Are you at your desk? I am stuck in an all-day board meeting and cannot take phone calls right now.',
      'I need you to purchase 4 digital Apple gift cards ($100 each) for client appreciation gifts within the next 30 minutes. Please keep this confidential and reply directly to this email with the redemption codes—I will reimburse you tonight.',
    ],
    clues: [
      {
        id: 'bec-gmail',
        label: 'Free webmail domain impersonating CEO',
        category: 'Sender Spoofing',
        snippet: 'elena.vance.exec@gmail.com',
        explanation:
          'Executives use corporate email accounts, not arbitrary @gmail.com addresses with mismatched display names.',
      },
      {
        id: 'bec-secrecy',
        label: 'Secrecy and no-phone-call excuse',
        category: 'Urgency & Pressure',
        snippet: 'stuck in an all-day board meeting ... keep this confidential',
        explanation:
          'Attackers invent excuses to prevent you from calling or checking with finance.',
      },
      {
        id: 'bec-giftcards',
        label: 'Unusual payment request (gift card codes)',
        category: 'Credential Request',
        snippet: '4 digital Apple gift cards ($100 each) ... reply with redemption codes',
        explanation:
          'Gift cards are untraceable and irreversible—legitimate corporate expenses follow standard procurement.',
      },
    ],
    verdictExplanation:
      'This is a Business Email Compromise (BEC) / CEO impersonation attack. It pairs a spoofed executive display name on a personal Gmail address with urgency, secrecy, and untraceable gift card codes.',
    safeAction:
      'Never buy gift cards or send funds based solely on email. Verify directly with the executive or your manager via an internal phone call or verified directory.',
  },
  {
    id: 'phish-sms-parcel',
    channel: 'SMS',
    title: 'Failed Package Delivery Fee Notice',
    difficulty: 'Beginner',
    isPhishing: true,
    senderName: 'Delivery Dispatch',
    senderAddress: '+44 7911 840219',
    authStatus: 'Unverified international SMS number',
    receivedAt: 'Today, 01:05 PM',
    subject: 'SMS Text Message',
    bodyParagraphs: [
      '[Postal Alert] Your parcel #US-99412 could not be delivered today due to an incomplete street number and $2.95 unpaid redelivery fee.',
      'Confirm your address and card within 12 hours before the package is returned to sender.',
    ],
    ctaText: 'usps-redelivery-fee.info/track',
    ctaDisplayUrl: 'https://usps-redelivery-fee.info/track',
    ctaActualUrl: 'https://usps-redelivery-fee.info/track?c=4419',
    clues: [
      {
        id: 'sms-number',
        label: 'Random international phone number',
        category: 'Sender Spoofing',
        snippet: '+44 7911 840219',
        explanation:
          'A domestic postal carrier does not text from a random international mobile number.',
      },
      {
        id: 'sms-domain',
        label: 'Unofficial .info lookalike link',
        category: 'Suspicious Link',
        snippet: 'usps-redelivery-fee.info/track',
        explanation:
          'Official postal alerts use official domains (such as usps.com), never hyphenated .info domains.',
      },
      {
        id: 'sms-fee',
        label: 'Small fee lure + 12-hour deadline',
        category: 'Urgency & Pressure',
        snippet: '$2.95 unpaid redelivery fee ... within 12 hours',
        explanation:
          'A tiny $2.95 fee lowers skepticism so victims type their full credit card number and billing details.',
      },
    ],
    verdictExplanation:
      'This is an SMS phishing ("smishing") attack. Attackers use a small $2.95 redelivery fee and a fake .info tracking domain to harvest credit card numbers and personal addresses.',
    safeAction:
      'Delete the text message and block the number. If you are expecting a parcel, check tracking directly on the carrier’s official website.',
  },
  {
    id: 'phish-payroll-html',
    channel: 'Email',
    title: 'Payroll Direct Deposit Adjustment Form',
    difficulty: 'Intermediate',
    isPhishing: true,
    senderName: 'HR Benefits Portal',
    senderAddress: 'benefits@hr-workday-portal.co',
    replyTo: 'benefits@hr-workday-portal.co',
    authStatus: 'SPF Neutral · Recently registered .co domain',
    receivedAt: 'Yesterday, 04:55 PM',
    subject: 'Action Required: Verify Direct Deposit Before Friday Run',
    bodyParagraphs: [
      'Dear Employee,',
      'A mandatory update to our payroll distribution schedule requires all staff to confirm their banking routing information before Friday 5:00 PM to avoid delayed paychecks.',
      'Open the attached form in your browser and sign in with your corporate credentials to confirm your account.',
    ],
    attachmentName: 'Payroll_Adjustment_Form.html',
    clues: [
      {
        id: 'pay-domain',
        label: 'Unofficial lookalike HR domain (.co)',
        category: 'Sender Spoofing',
        snippet: 'benefits@hr-workday-portal.co',
        explanation:
          'Uses a lookalike ".co" domain combining "hr" and "workday" instead of your company domain.',
      },
      {
        id: 'pay-generic',
        label: 'Generic greeting + paycheck fear trigger',
        category: 'Urgency & Pressure',
        snippet: 'Dear Employee ... avoid delayed paychecks',
        explanation:
          'Threatening delayed pay creates anxiety while the generic greeting suggests a mass phishing campaign.',
      },
      {
        id: 'pay-html',
        label: 'Suspicious .html file attachment',
        category: 'Attachment Risk',
        snippet: 'Payroll_Adjustment_Form.html',
        explanation:
          'Attackers attach .html files to display an offline fake login page inside your browser, bypassing email link scanners.',
      },
    ],
    verdictExplanation:
      'This is a payroll credential-harvesting attack. Attaching an `.html` form is a common evasion trick used to launch a fake sign-in page locally in the browser.',
    safeAction:
      'Never open unexpected `.html`, `.zip`, or `.exe` attachments. Log into your real HR portal directly via your company intranet.',
  },
  {
    id: 'legit-github-ssh',
    channel: 'Email',
    title: 'Security Alert: New SSH Key Added',
    difficulty: 'Intermediate',
    isPhishing: false,
    senderName: 'GitHub',
    senderAddress: 'noreply@github.com',
    replyTo: 'noreply@github.com',
    authStatus: 'SPF Pass · DKIM Signed (github.com)',
    receivedAt: 'Today, 08:19 AM',
    subject: '[GitHub] A new public SSH key was added to your account',
    bodyParagraphs: [
      'Hi @sam-dev,',
      'A new public SSH key ("Workstation-Laptop-2026") was added to your GitHub account on November 22, 2026.',
      'If you added this key recently, no further action is needed. If you do not recognize this activity, visit https://github.com/settings/keys directly in your browser to remove the key and rotate your password.',
    ],
    ctaText: 'https://github.com/settings/keys',
    ctaDisplayUrl: 'https://github.com/settings/keys',
    ctaActualUrl: 'https://github.com/settings/keys',
    clues: [],
    verdictExplanation:
      'This is a legitimate security notification. It originates from the authentic github.com domain with valid SPF and DKIM signatures, addresses the exact account handle, uses the real HTTPS URL matching the display text, and does not ask you to reply with credentials.',
    safeAction:
      'If you recognize adding the SSH key, no action is needed. Otherwise, visit github.com directly to audit your keys.',
  },
];
