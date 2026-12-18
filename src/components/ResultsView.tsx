import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { QuizQuestion, SavedStats, UserAnswerRecord } from '../types/quiz';
import { speakEnglish } from '../utils/audio';
import { HolidayIllustration } from './HolidayIllustrations';

interface ResultsViewProps {
  questions: QuizQuestion[];
  answers: Record<number, UserAnswerRecord>;
  elapsedSeconds: number;
  stats: SavedStats;
  onRetryAll: () => void;
  onRetryMissed: (missedIds: number[]) => void;
  onOpenVocabulary: () => void;
}

type ReviewFilter = 'all' | 'correct' | 'missed';

export function ResultsView({
  questions,
  answers,
  elapsedSeconds,
  stats,
  onRetryAll,
  onRetryMissed,
  onOpenVocabulary,
}: ResultsViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');

  const total = questions.length;
  const correctCount = questions.filter((q) => answers[q.id]?.isCorrect).length;
  const missedQuestions = questions.filter((q) => !answers[q.id]?.isCorrect);
  const percent = total > 0 ? Math.round((correctCount / total) * 100) : 0;

  const part1Questions = questions.filter((q) => q.part === 'part1');
  const part2Questions = questions.filter((q) => q.part === 'part2');
  const part1Correct = part1Questions.filter((q) => answers[q.id]?.isCorrect).length;
  const part2Correct = part2Questions.filter((q) => answers[q.id]?.isCorrect).length;

  const minutes = Math.floor(elapsedSeconds / 60);
  const seconds = elapsedSeconds % 60;
  const timeFormatted = `${minutes}:${String(seconds).padStart(2, '0')}`;

  const tier =
    percent >= 90
      ? {
          title: 'Christmas Vocabulary Master',
          subtitle: 'Outstanding command of holiday English words.',
        }
      : percent >= 75
      ? {
          title: 'Festive Scholar',
          subtitle: 'Great work! Just a few tricky terms left to polish.',
        }
      : percent >= 50
      ? {
          title: 'Holiday Explorer',
          subtitle: 'Solid foundation. Try the flashcards to lock in the missed words.',
        }
      : {
          title: 'Keep Practicing',
          subtitle: 'Review the explanations below and give the quiz another try.',
        };

  const filteredQuestions = questions.filter((q) => {
    const rec = answers[q.id];
    if (filter === 'correct') return Boolean(rec?.isCorrect);
    if (filter === 'missed') return !rec?.isCorrect;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12 animate-fade-up">
      {/* Score Summary Card */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent-gold)]">
              <Award className="w-4 h-4 shrink-0" />
              <span>Quiz Complete</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] text-balance">
              {tier.title}
            </h1>

            <p className="text-sm sm:text-base text-[var(--text-secondary)] max-w-lg">
              {tier.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {missedQuestions.length > 0 && (
                <button
                  type="button"
                  onClick={() => onRetryMissed(missedQuestions.map((q) => q.id))}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-crimson)] hover:bg-[var(--accent-crimson-hover)] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retry {missedQuestions.length} Missed</span>
                </button>
              )}

              <button
                type="button"
                onClick={onRetryAll}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--accent-pine)] hover:bg-[var(--accent-pine-hover)] text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>

              <button
                type="button"
                onClick={onOpenVocabulary}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--bg-subtle)] hover:bg-[#e5dfd3] text-[var(--text-primary)] text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Study Flashcards</span>
              </button>
            </div>
          </div>

          {/* Numeric Score Display */}
          <div className="md:col-span-5 flex flex-col items-center justify-center p-6 rounded-2xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
            <div className="font-mono-nums text-5xl sm:text-6xl font-semibold text-[var(--accent-pine)]">
              {correctCount}
              <span className="text-2xl sm:text-3xl text-[var(--text-muted)]">/{total}</span>
            </div>
            <div className="mt-2 font-mono-nums text-sm font-semibold text-[var(--text-secondary)]">
              {percent}% accuracy · {timeFormatted}
            </div>
            <div className="mt-4 w-full h-2 rounded-full bg-[var(--bg-subtle)] overflow-hidden">
              <div
                className="h-full bg-[var(--accent-pine)] rounded-full transition-all duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>

            <div className="mt-5 w-full grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border-hairline)] text-center">
              <div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  Part 1 Choice
                </div>
                <div className="font-mono-nums text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                  {part1Questions.length > 0 ? `${part1Correct}/${part1Questions.length}` : '—'}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium text-[var(--text-muted)]">
                  Part 2 True/False
                </div>
                <div className="font-mono-nums text-sm font-semibold text-[var(--text-primary)] mt-0.5">
                  {part2Questions.length > 0 ? `${part2Correct}/${part2Questions.length}` : '—'}
                </div>
              </div>
            </div>

            {stats.bestScoreAll !== null && (
              <p className="mt-3 text-xs text-[var(--text-muted)] tabular-nums">
                All-time best (20Q): {stats.bestScoreAll} / 20 ({stats.bestPercentAll}%)
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Answer Review Section */}
      <section className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Answer Review
          </h2>

          <div className="flex items-center gap-1 p-1 bg-[var(--bg-subtle)] rounded-lg">
            {(
              [
                { id: 'all', label: `All (${total})` },
                { id: 'correct', label: `Correct (${correctCount})` },
                { id: 'missed', label: `Missed (${missedQuestions.length})` },
              ] as { id: ReviewFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[var(--bg-surface)] text-[var(--accent-pine)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            No questions match this filter.
          </div>
        ) : (
          <div className="space-y-3">
            {filteredQuestions.map((q) => {
              const rec = answers[q.id];
              const isCorrect = Boolean(rec?.isCorrect);
              const selectedOpt = q.options.find((o) => o.id === rec?.selectedOptionId);
              const correctOpt = q.options.find((o) => o.id === q.correctOptionId);

              return (
                <article
                  key={q.id}
                  className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start"
                >
                  <div className="w-20 h-16 sm:w-24 sm:h-20 rounded-lg overflow-hidden border border-[var(--border-hairline)] shrink-0 bg-[#f4f1ea]">
                    <HolidayIllustration visualKey={q.visualKey} alt={q.targetTerm} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono-nums font-semibold text-[var(--text-muted)]">
                          Q{q.id}
                        </span>
                        <span aria-hidden="true" className="text-[var(--text-muted)]">·</span>
                        <span
                          className={`font-semibold inline-flex items-center gap-1 ${
                            isCorrect
                              ? 'text-[var(--accent-pine)]'
                              : 'text-[var(--accent-crimson)]'
                          }`}
                        >
                          {isCorrect ? (
                            <Check className="w-3.5 h-3.5" />
                          ) : (
                            <X className="w-3.5 h-3.5" />
                          )}
                          {isCorrect ? 'Correct' : rec ? 'Missed' : 'Skipped'}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => speakEnglish(q.speechText)}
                        className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-pine)] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{q.targetTerm}</span>
                      </button>
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                      {q.prompt}
                    </h3>

                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm">
                      <span className="text-[var(--text-secondary)]">
                        Your answer:{' '}
                        <strong
                          className={
                            isCorrect
                              ? 'text-[var(--accent-pine)]'
                              : 'text-[var(--accent-crimson)]'
                          }
                        >
                          {selectedOpt ? selectedOpt.text : 'No answer'}
                        </strong>
                      </span>
                      {!isCorrect && (
                        <span className="text-[var(--text-secondary)]">
                          Correct answer:{' '}
                          <strong className="text-[var(--accent-pine)]">
                            {correctOpt?.text}
                          </strong>
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-muted)]">
                      {q.explanation}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
