export type QuizPart = 'part1' | 'part2';

export type QuizMode = 'all' | 'part1' | 'part2' | 'missed';

export type AppView = 'home' | 'quiz' | 'results' | 'vocabulary';

export type VisualKey =
  | 'santa'
  | 'poinsettia'
  | 'gloves'
  | 'stocking'
  | 'wreath'
  | 'christmas-tree'
  | 'ornament'
  | 'candy-cane'
  | 'nutcracker'
  | 'elf'
  | 'gingerbread'
  | 'reindeer'
  | 'candle'
  | 'mittens'
  | 'mince-pies'
  | 'sleigh'
  | 'bells'
  | 'fireplace'
  | 'crackers'
  | 'snowman';

export interface QuizOption {
  id: string;
  label: string;
  text: string;
}

export interface QuizQuestion {
  id: number;
  part: QuizPart;
  type: 'mcq' | 'tf';
  prompt: string;
  promptLanguage: 'ru' | 'en' | 'mixed';
  speechText: string;
  options: QuizOption[];
  correctOptionId: string;
  targetTerm: string;
  translationRu: string;
  phonetic: string;
  explanation: string;
  visualKey: VisualKey;
}

export interface VocabularyItem {
  id: string;
  termEn: string;
  translationRu: string;
  phonetic: string;
  category: 'Characters' | 'Decor' | 'Food & Treats' | 'Winter Clothes' | 'Traditions';
  exampleEn: string;
  exampleRu: string;
  visualKey: VisualKey;
  questionNumber: number;
}

export interface UserAnswerRecord {
  questionId: number;
  selectedOptionId: string;
  isCorrect: boolean;
  usedHint: boolean;
}

export interface QuizSettings {
  mode: QuizMode;
  shuffle: boolean;
  revealMode: 'after-answer' | 'always-show';
  soundEnabled: boolean;
  snowEnabled: boolean;
}

export interface SavedStats {
  bestScoreAll: number | null;
  bestPercentAll: number | null;
  totalCompleted: number;
  lastScore: number | null;
  lastTotal: number | null;
  lastDate: string | null;
  lastMissedIds: number[];
}
