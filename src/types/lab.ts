export type LabTab =
  | 'lessons'
  | 'phishing'
  | 'quizzes'
  | 'password'
  | 'security'
  | 'report';

export interface LessonQuickCheck {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  week: 1 | 2 | 3 | 4;
  weekTitle: string;
  title: string;
  duration: string;
  summary: string;
  keyPoints: string[];
  exampleTitle: string;
  exampleBad: string;
  exampleGood: string;
  quickCheck: LessonQuickCheck;
}

export interface PhishingClue {
  id: string;
  label: string;
  category: 'Sender Spoofing' | 'Urgency & Pressure' | 'Suspicious Link' | 'Attachment Risk' | 'Credential Request';
  snippet: string;
  explanation: string;
}

export interface PhishingScenario {
  id: string;
  channel: 'Email' | 'SMS';
  title: string;
  difficulty: 'Beginner' | 'Intermediate';
  isPhishing: boolean;
  senderName: string;
  senderAddress: string;
  replyTo?: string;
  authStatus: string;
  receivedAt: string;
  subject: string;
  bodyParagraphs: string[];
  ctaText?: string;
  ctaDisplayUrl?: string;
  ctaActualUrl?: string;
  attachmentName?: string;
  clues: PhishingClue[];
  verdictExplanation: string;
  safeAction: string;
}

export interface QuizScenario {
  id: string;
  topic: string;
  title: string;
  scenarioText: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  takeaway: string;
}

export interface PasswordEvaluation {
  length: number;
  score: number; // 0 to 100
  strengthLabel: 'Very Weak' | 'Weak' | 'Fair' | 'Strong' | 'Very Strong';
  entropyBits: number;
  estimatedCrackTime: string;
  checks: {
    minLength12: boolean;
    hasLower: boolean;
    hasUpper: boolean;
    hasNumber: boolean;
    hasSymbol: boolean;
  };
  warnings: string[];
  suggestions: string[];
}

export interface PhishingAttempt {
  verdict: 'phishing' | 'legitimate';
  selectedClueIds: string[];
  correctVerdict: boolean;
  cluesFoundCount: number;
  totalCluesCount: number;
}
