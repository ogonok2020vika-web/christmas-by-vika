import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  RotateCcw,
  Shuffle,
  Snowflake,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/quizData';
import { QuizMode, QuizSettings, SavedStats } from '../types/quiz';

interface WelcomeViewProps {
  settings: QuizSettings;
  stats: SavedStats;
  onUpdateSettings: (patch: Partial<QuizSettings>) => void;
  onStartQuiz: (overrideMode?: QuizMode) => void;
  onOpenVocabulary: () => void;
}

export function WelcomeView({
  settings,
  stats,
  onUpdateSettings,
  onStartQuiz,
  onOpenVocabulary,
}: WelcomeViewProps) {
  const [heroError, setHeroError] = useState(false);

  const modeOptions: { id: QuizMode; label: string; count: number }[] = [
    { id: 'all', label: 'Full Quiz', count: 20 },
    { id: 'part1', label: 'Part 1: Choice', count: 10 },
    { id: 'part2', label: 'Part 2: True / False', count: 10 },
  ];

  const selectedCount =
    settings.mode === 'part1' ? 10 : settings.mode === 'part2' ? 10 : 20;

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12 animate-fade-up">
      {/* Main 2-column split hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left: Editorial copy & quiz launcher */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div className="space-y-5">
            <p className="text-xs sm:text-sm font-medium text-[var(--accent-crimson)] tracking-normal">
              English &amp; Russian Holiday Vocabulary · 20 Questions
            </p>

            <h1 className="font-display text-4xl sm:text-5xl font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance">
              Christmas Vocabulary Quiz
            </h1>

            <p className="text-base leading-relaxed text-[var(--text-secondary)] max-w-xl">
              Test your knowledge of festive English words with two interactive rounds:
              multiple-choice translations and True or False statements. Listen to English
              pronunciation, check instant explanations, and review every term with illustrated
              flashcards.
            </p>
          </div>

          {/* Interactive setup panel */}
          <div className="mt-8 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-[var(--text-secondary)]">
                Choose a quiz round
              </div>
              <div
                role="tablist"
                aria-label="Quiz mode"
                className="grid grid-cols-3 gap-1.5 p-1 bg-[var(--bg-subtle)] rounded-xl"
              >
                {modeOptions.map((opt) => {
                  const active = settings.mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => onUpdateSettings({ mode: opt.id })}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap truncate cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-pine)] shadow-sm'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clean inline toggles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ shuffle: !settings.shuffle })}
                aria-pressed={settings.shuffle}
                className={`min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                  settings.shuffle
                    ? 'border-[var(--accent-pine)] bg-[var(--bg-pine-soft)] text-[var(--accent-pine)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Shuffle className="w-3.5 h-3.5 shrink-0" />
                <span>Shuffle</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({
                    revealMode:
                      settings.revealMode === 'always-show' ? 'after-answer' : 'always-show',
                  })
                }
                aria-pressed={settings.revealMode === 'always-show'}
                className={`min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                  settings.revealMode === 'always-show'
                    ? 'border-[var(--accent-pine)] bg-[var(--bg-pine-soft)] text-[var(--accent-pine)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {settings.revealMode === 'always-show' ? (
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{settings.revealMode === 'always-show' ? 'Pictures On' : 'Reveal After'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                aria-pressed={settings.soundEnabled}
                className={`min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                  settings.soundEnabled
                    ? 'border-[var(--accent-pine)] bg-[var(--bg-pine-soft)] text-[var(--accent-pine)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{settings.soundEnabled ? 'Sound On' : 'Sound Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => onUpdateSettings({ snowEnabled: !settings.snowEnabled })}
                aria-pressed={settings.snowEnabled}
                className={`min-h-[42px] px-3 py-2 rounded-lg border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] ${
                  settings.snowEnabled
                    ? 'border-[var(--accent-pine)] bg-[var(--bg-pine-soft)] text-[var(--accent-pine)]'
                    : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Snowflake className="w-3.5 h-3.5 shrink-0" />
                <span>{settings.snowEnabled ? 'Snow On' : 'Snow Off'}</span>
              </button>
            </div>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onStartQuiz(settings.mode === 'missed' ? 'all' : settings.mode)}
                className="flex-1 sm:flex-initial min-h-[46px] px-6 py-2.5 bg-[var(--accent-pine)] hover:bg-[var(--accent-pine-hover)] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[var(--accent-pine)]"
              >
                <span>Start {selectedCount}-Question Quiz</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onOpenVocabulary}
                className="min-h-[46px] px-5 py-2.5 bg-[var(--bg-subtle)] hover:bg-[#e5dfd3] text-[var(--text-primary)] text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)]"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Flashcards</span>
              </button>
            </div>

            {stats.lastMissedIds.length > 0 && (
              <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-4">
                <span className="text-xs text-[var(--text-secondary)]">
                  You have{' '}
                  <strong className="font-semibold text-[var(--accent-crimson)] tabular-nums">
                    {stats.lastMissedIds.length}
                  </strong>{' '}
                  missed {stats.lastMissedIds.length === 1 ? 'question' : 'questions'} from your
                  last attempt.
                </span>
                <button
                  type="button"
                  onClick={() => onStartQuiz('missed')}
                  className="text-xs font-semibold text-[var(--accent-crimson)] hover:underline flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry missed</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right: Hero storybook artwork */}
        <div className="lg:col-span-6">
          <div className="h-full min-h-[280px] sm:min-h-[380px] lg:min-h-0 rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)] relative">
            {!heroError ? (
              <img
                src={HERO_IMAGE_PATH}
                alt="Cozy illustrated Christmas living room with decorated tree, stockings, fireplace, wreath, nutcracker, and candy canes"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#eaf1ee] via-[#f7f5f0] to-[#f6f0e3]">
                <Snowflake className="w-12 h-12 text-[var(--accent-pine)] mb-3 opacity-80" />
                <p className="font-display text-2xl font-semibold text-[var(--accent-pine)]">
                  Holiday Vocabulary Edition
                </p>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  20 illustrated Christmas words in English and Russian
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/70 via-black/30 to-transparent pointer-events-none" />
            <div className="absolute inset-x-5 bottom-4 flex items-center justify-between text-white text-xs sm:text-sm">
              <span className="font-medium">Santa · Wreath · Nutcracker · Stocking</span>
              <span className="font-mono-nums opacity-90">20 Words</span>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column structured overview strip */}
      <section className="mt-10 pt-8 border-t border-[var(--border-hairline)] grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Part 1 · Questions 1–10</p>
          <p className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
            Multiple Choice
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Pick the right English or Russian translation from four options.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Part 2 · Questions 11–20</p>
          <p className="mt-1 font-display text-xl font-semibold text-[var(--text-primary)]">
            True or False
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
            Spot which bilingual word pairings are accurate and which are traps.
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Best Full-Quiz Score</p>
          <p className="mt-1 font-mono-nums text-2xl font-semibold text-[var(--accent-pine)]">
            {stats.bestScoreAll !== null ? `${stats.bestScoreAll} / 20` : '—'}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {stats.bestPercentAll !== null
              ? `Personal best: ${stats.bestPercentAll}%`
              : 'Complete the full quiz to record your best.'}
          </p>
        </div>

        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">Sessions Completed</p>
          <p className="mt-1 font-mono-nums text-2xl font-semibold text-[var(--text-primary)]">
            {stats.totalCompleted}
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {stats.lastScore !== null && stats.lastTotal !== null
              ? `Last run: ${stats.lastScore} / ${stats.lastTotal}`
              : 'Progress saves automatically in this browser.'}
          </p>
        </div>
      </section>
    </div>
  );
}
