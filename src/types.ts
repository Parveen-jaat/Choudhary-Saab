export type LanguageType = 'hindi' | 'hinglish' | 'english';
export type PersonaType = 'mentor' | 'solver' | 'assistant' | 'brainstormer';
export type VoiceNameType = 'Zephyr' | 'Kore' | 'Puck' | 'Fenrir' | 'Charon';
export type PriorityType = 'high' | 'medium' | 'low';

export interface ActionStep {
  step: number;
  title: string;
  description: string;
  actionableTask?: string;
}

export interface ProblemSolution {
  problemSummary: string;
  rootCauseAnalysis: string;
  solutionSteps: ActionStep[];
  proTips: string[];
  pitfallsToAvoid: string[];
  speechSummary: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  speechText?: string;
  actionItems?: string[];
  summary?: string;
  category?: string;
  problemSolution?: ProblemSolution;
  timestamp: string;
  isAudioPlaying?: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  priority: PriorityType;
  dueDate?: string;
  category: string;
  createdAt: string;
}

export interface VoiceNote {
  id: string;
  title: string;
  transcript: string;
  summary: string;
  actionItems: string[];
  createdAt: string;
}

export interface AssistantConfig {
  language: LanguageType;
  persona: PersonaType;
  voiceName: VoiceNameType;
  autoSpeak: boolean;
  speechRate: number; // 0.8 to 1.5
  useGeminiTTS: boolean;
  userName: string;
  userProfession: string;
}
