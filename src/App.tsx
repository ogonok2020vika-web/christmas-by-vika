/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { SnowCanvas } from './components/SnowCanvas';
import { TopBar } from './components/TopBar';
import { VocabularyView } from './components/VocabularyView';
import { WelcomeView } from './components/WelcomeView';
import { QUIZ_QUESTIONS } from './data/quizData';
import {
  AppView,
  QuizMode,
  QuizQuestion,
  QuizSettings,
  SavedStats,
  UserAnswerRecord,
} from './types/quiz';
import {
  playCompleteFanfare,
  playCorrectChime,
  playIncorrectTone,
  stopSpeaking,
} from './utils/audio';

const STORAGE_STATS_KEY = 'christmas-quiz-stats-v1';
const STORAGE_SETTINGS_KEY = 'christmas-quiz-settings-v1';

const DEFAULT_STATS: SavedStats = {
  bestScoreAll: null,
  bestPercentAll: null,
  totalCompleted: 0,
  lastScore: null,
  lastTotal: null,
  lastDate: null,
  lastMissedIds: [],
};

const DEFAULT_SETTINGS: QuizSettings = {
  mode: 'all',
  shuffle: false,
  revealMode: 'after-answer',
  soundEnabled: true,
  snowEnabled: true,
};

const VALID_MODES: QuizMode[] = ['all', 'part1', 'part2', 'missed'];
const VALID_QUESTION_IDS = new Set(QUIZ_QUESTIONS.map((q) => q.id));

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function loadSettings(): QuizSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return DEFAULT_SETTINGS;

    const mode =
      typeof parsed.mode === 'string' && VALID_MODES.includes(parsed.mode as QuizMode)
        ? (parsed.mode as QuizMode)
        : DEFAULT_SETTINGS.mode;
    const revealMode =
      parsed.revealMode === 'always-show' || parsed.revealMode === 'after-answer'
        ? parsed.revealMode
        : DEFAULT_SETTINGS.revealMode;

    return {
      mode,
      revealMode,
      shuffle: typeof parsed.shuffle === 'boolean' ? parsed.shuffle : DEFAULT_SETTINGS.shuffle,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean'
          ? parsed.soundEnabled
          : DEFAULT_SETTINGS.soundEnabled,
      snowEnabled:
        typeof parsed.snowEnabled === 'boolean'
          ? parsed.snowEnabled
          : DEFAULT_SETTINGS.snowEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadStats(): SavedStats {
  if (typeof window === 'undefined') return DEFAULT_STATS;
  try {
    const raw = window.localStorage.getItem(STORAGE_STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return DEFAULT_STATS;

    const lastMissedIds = Array.isArray(parsed.lastMissedIds)
      ? parsed.lastMissedIds.filter(
          (id): id is number => typeof id === 'number' && VALID_QUESTION_IDS.has(id)
        )
      : [];

    return {
      bestScoreAll: typeof parsed.bestScoreAll === 'number' ? parsed.bestScoreAll : null,
      bestPercentAll: typeof parsed.bestPercentAll === 'number' ? parsed.bestPercentAll : null,
      totalCompleted: typeof parsed.totalCompleted === 'number' ? parsed.totalCompleted : 0,
      lastScore: typeof parsed.lastScore === 'number' ? parsed.lastScore : null,
      lastTotal: typeof parsed.lastTotal === 'number' ? parsed.lastTotal : null,
      lastDate: typeof parsed.lastDate === 'string' ? parsed.lastDate : null,
      lastMissedIds,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestionList(
  mode: QuizMode,
  shouldShuffle: boolean,
  missedIds: number[] = []
): QuizQuestion[] {
  let pool: QuizQuestion[];
  if (mode === 'part1') {
    pool = QUIZ_QUESTIONS.filter((q) => q.part === 'part1');
  } else if (mode === 'part2') {
    pool = QUIZ_QUESTIONS.filter((q) => q.part === 'part2');
  } else if (mode === 'missed' && missedIds.length > 0) {
    pool = QUIZ_QUESTIONS.filter((q) => missedIds.includes(q.id));
  } else {
    pool = [...QUIZ_QUESTIONS];
  }

  return shouldShuffle ? shuffleArray(pool) : pool;
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [settings, setSettings] = useState<QuizSettings>(loadSettings);
  const [stats, setStats] = useState<SavedStats>(loadStats);

  const [sessionId, setSessionId] = useState(0);
  const [sessionMode, setSessionMode] = useState<QuizMode>('all');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>(() =>
    buildQuestionList('all', false)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, UserAnswerRecord>>({});
  const [streak, setStreak] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Guard against double-click / double-keypress race conditions before re-render
  const answeredIdsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_STATS_KEY, JSON.stringify(stats));
    } catch {
      // Ignore storage quota errors
    }
  }, [stats]);

  const handleUpdateSettings = useCallback((patch: Partial<QuizSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const startQuiz = useCallback(
    (overrideMode?: QuizMode, customMissedIds?: number[]) => {
      stopSpeaking();
      const modeToUse = overrideMode ?? (settings.mode === 'missed' ? 'all' : settings.mode);
      const missedPool = customMissedIds ?? stats.lastMissedIds;
      const effectiveMode: QuizMode =
        modeToUse === 'missed' && missedPool.length === 0 ? 'all' : modeToUse;

      const list = buildQuestionList(effectiveMode, settings.shuffle, missedPool);
      answeredIdsRef.current = new Set();
      setSessionId((id) => id + 1);
      setSessionMode(effectiveMode);
      setSessionQuestions(list);
      setCurrentIndex(0);
      setAnswers({});
      setStreak(0);
      setStartedAt(Date.now());
      setElapsedSeconds(0);
      setView('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [settings.mode, settings.shuffle, stats.lastMissedIds]
  );

  const handleNavigate = useCallback(
    (nextView: AppView) => {
      stopSpeaking();
      if (nextView === 'quiz' && view !== 'quiz') {
        const desiredMode = settings.mode === 'missed' ? 'all' : settings.mode;
        const hasActiveSession =
          Object.keys(answers).length > 0 &&
          view !== 'results' &&
          sessionMode === desiredMode;
        if (!hasActiveSession) {
          startQuiz(desiredMode);
          return;
        }
      }
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [view, answers, settings.mode, sessionMode, startQuiz]
  );

  const handleSelectOption = useCallback(
    (question: QuizQuestion, optionId: string, usedHint: boolean) => {
      if (answeredIdsRef.current.has(question.id)) return;
      answeredIdsRef.current.add(question.id);

      const isCorrect = optionId === question.correctOptionId;

      setAnswers((prev) => ({
        ...prev,
        [question.id]: {
          questionId: question.id,
          selectedOptionId: optionId,
          isCorrect,
          usedHint,
        },
      }));

      if (isCorrect) {
        setStreak((s) => s + 1);
        playCorrectChime(settings.soundEnabled);
      } else {
        setStreak(0);
        playIncorrectTone(settings.soundEnabled);
      }
    },
    [settings.soundEnabled]
  );

  const handleFinish = useCallback(() => {
    if (view !== 'quiz') return;
    stopSpeaking();

    const durationSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
    setElapsedSeconds(durationSec);

    const total = sessionQuestions.length;
    const correct = sessionQuestions.filter((q) => answers[q.id]?.isCorrect).length;
    const missedIds = sessionQuestions
      .filter((q) => !answers[q.id]?.isCorrect)
      .map((q) => q.id);
    const percent = total > 0 ? Math.round((correct / total) * 100) : 0;

    setStats((prev) => {
      const isFull = sessionMode === 'all' && total === QUIZ_QUESTIONS.length;
      const nextBestScore = isFull
        ? prev.bestScoreAll === null
          ? correct
          : Math.max(prev.bestScoreAll, correct)
        : prev.bestScoreAll;
      const nextBestPercent = isFull
        ? prev.bestPercentAll === null
          ? percent
          : Math.max(prev.bestPercentAll, percent)
        : prev.bestPercentAll;

      return {
        bestScoreAll: nextBestScore,
        bestPercentAll: nextBestPercent,
        totalCompleted: prev.totalCompleted + 1,
        lastScore: correct,
        lastTotal: total,
        lastDate: new Date().toISOString(),
        lastMissedIds: missedIds,
      };
    });

    playCompleteFanfare(settings.soundEnabled, percent);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view, startedAt, sessionQuestions, answers, sessionMode, settings.soundEnabled]);

  return (
    <div className="relative min-h-screen flex flex-col text-[var(--text-primary)] overflow-x-clip">
      <SnowCanvas enabled={settings.snowEnabled} />

      <TopBar
        currentView={view}
        onNavigate={handleNavigate}
        onStartQuiz={() => startQuiz(settings.mode === 'missed' ? 'all' : settings.mode)}
      />

      <main className="relative z-10 flex-1">
        {view === 'home' && (
          <WelcomeView
            settings={settings}
            stats={stats}
            onUpdateSettings={handleUpdateSettings}
            onStartQuiz={(mode) => startQuiz(mode)}
            onOpenVocabulary={() => handleNavigate('vocabulary')}
          />
        )}

        {view === 'quiz' && (
          <QuizView
            key={sessionId}
            questions={sessionQuestions}
            currentIndex={currentIndex}
            answers={answers}
            streak={streak}
            settings={settings}
            onSelectOption={handleSelectOption}
            onNext={() =>
              setCurrentIndex((prev) => Math.min(sessionQuestions.length - 1, prev + 1))
            }
            onPrevious={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
            onJumpTo={(idx) => setCurrentIndex(idx)}
            onRestart={() => startQuiz(sessionMode)}
            onFinish={handleFinish}
            onUpdateSettings={handleUpdateSettings}
          />
        )}

        {view === 'results' && (
          <ResultsView
            questions={sessionQuestions}
            answers={answers}
            elapsedSeconds={elapsedSeconds}
            stats={stats}
            onRetryAll={() => startQuiz('all')}
            onRetryMissed={(missedIds) => startQuiz('missed', missedIds)}
            onOpenVocabulary={() => handleNavigate('vocabulary')}
          />
        )}

        {view === 'vocabulary' && <VocabularyView />}
      </main>

      <footer className="relative z-10 border-t border-[var(--border-hairline)] mt-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--text-muted)]">
          <span>Christmas Vocabulary Quiz · English &amp; Russian</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('vocabulary')}
              className="hover:text-[var(--accent-pine)] transition-colors cursor-pointer"
            >
              Vocabulary Deck
            </button>
            <button
              type="button"
              onClick={() => handleUpdateSettings({ snowEnabled: !settings.snowEnabled })}
              className="hover:text-[var(--accent-pine)] transition-colors cursor-pointer"
            >
              {settings.snowEnabled ? 'Hide Snow' : 'Show Snow'}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
