/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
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

function loadFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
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
  const [settings, setSettings] = useState<QuizSettings>(() =>
    loadFromStorage(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS)
  );
  const [stats, setStats] = useState<SavedStats>(() =>
    loadFromStorage(STORAGE_STATS_KEY, DEFAULT_STATS)
  );

  const [sessionMode, setSessionMode] = useState<QuizMode>('all');
  const [sessionQuestions, setSessionQuestions] = useState<QuizQuestion[]>(() =>
    buildQuestionList('all', false)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, UserAnswerRecord>>({});
  const [streak, setStreak] = useState(0);
  const [startedAt, setStartedAt] = useState<number>(() => Date.now());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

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
      const modeToUse = overrideMode ?? (settings.mode === 'missed' ? 'all' : settings.mode);
      const missedPool = customMissedIds ?? stats.lastMissedIds;
      const effectiveMode: QuizMode =
        modeToUse === 'missed' && missedPool.length === 0 ? 'all' : modeToUse;

      const list = buildQuestionList(effectiveMode, settings.shuffle, missedPool);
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
      if (nextView === 'quiz' && view !== 'quiz') {
        if (Object.keys(answers).length === 0 && view === 'home') {
          startQuiz(settings.mode === 'missed' ? 'all' : settings.mode);
          return;
        }
        if (view === 'results') {
          startQuiz('all');
          return;
        }
      }
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [view, answers, settings.mode, startQuiz]
  );

  const handleSelectOption = useCallback(
    (question: QuizQuestion, optionId: string, usedHint: boolean) => {
      if (answers[question.id]) return;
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
    [answers, settings.soundEnabled]
  );

  const handleFinish = useCallback(() => {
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
  }, [startedAt, sessionQuestions, answers, sessionMode, settings.soundEnabled]);

  return (
    <div className="relative min-h-screen flex flex-col text-[var(--text-primary)]">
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
