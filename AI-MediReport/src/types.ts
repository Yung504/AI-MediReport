export interface KeyFinding {
  term: string;
  explanation: string;
}

export interface SimplifiedValue {
  testName: string;
  value: string;
  status: string; // normal, high, low, abnormal
  interpretation: string;
}

export interface PrescriptionItem {
  medicine: string;
  dosage: string;
  purpose: string;
  instructions: string;
}

export interface TranslationResult {
  summary: string;
  keyFindings: KeyFinding[];
  simplifiedValues: SimplifiedValue[];
  prescriptions: PrescriptionItem[];
  actionableSteps: string[];
  suggestedQuestions: string[];
  laymanTranslation: string;
}

export interface SavedReport {
  id: string;
  fileName: string;
  fileSize: string;
  fileType: string; // PDF, Image, etc.
  uploadedAt: string;
  customNotes: string;
  result: TranslationResult;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface AppUser {
  name: string;
  email: string;
  isGuest: boolean;
}
