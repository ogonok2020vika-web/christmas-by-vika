import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, RotateCw, Shuffle, Volume2 } from 'lucide-react';
import { VOCABULARY_ITEMS } from '../data/quizData';
import { VocabularyItem } from '../types/quiz';
import { speakEnglish } from '../utils/audio';
import { HolidayIllustration } from './HolidayIllustrations';

type CategoryFilter = 'All' | VocabularyItem['category'];

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Characters',
  'Decor',
  'Food & Treats',
  'Winter Clothes',
  'Traditions',
];

export function VocabularyView() {
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const deck = useMemo(() => {
    const base =
      category === 'All'
        ? VOCABULARY_ITEMS
        : VOCABULARY_ITEMS.filter((item) => item.category === category);
    if (!shuffledOrder) return base;
    return [...base].sort((a, b) => shuffledOrder.indexOf(a.id) - shuffledOrder.indexOf(b.id));
  }, [category, shuffledOrder]);

  const safeIndex = deck.length > 0 ? Math.min(activeIndex, deck.length - 1) : 0;
  const activeCard = deck[safeIndex];

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategory(next);
    setActiveIndex(0);
    setFlipped(false);
  };

  const handleShuffle = () => {
    const ids = VOCABULARY_ITEMS.map((item) => item.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setActiveIndex(0);
    setFlipped(false);
  };

  const handlePrev = () => {
    setFlipped(false);
    setActiveIndex((prev) => (prev === 0 ? deck.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setFlipped(false);
    setActiveIndex((prev) => (prev + 1) % deck.length);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12 animate-fade-up">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-[var(--accent-crimson)]">
            Interactive Flashcard Deck · 20 Terms
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[var(--text-primary)] mt-1">
            Christmas Vocabulary
          </h1>
        </div>

        <button
          type="button"
          onClick={handleShuffle}
          className="self-start sm:self-auto min-h-[40px] px-4 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-pine)] hover:text-[var(--accent-pine)] flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span>Shuffle Deck</span>
        </button>
      </header>

      {/* Category Filter Tabs */}
      <div className="mb-8 flex flex-wrap items-center gap-1.5 p-1 bg-[var(--bg-subtle)] rounded-xl w-fit max-w-full">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => handleCategoryChange(cat)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              category === cat
                ? 'bg-[var(--bg-surface)] text-[var(--accent-pine)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive 3D Flashcard Stage */}
      {activeCard && (
        <section className="max-w-2xl mx-auto mb-14">
          <div className="perspective-1000">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={`Flashcard for ${activeCard.termEn}. Click to flip for translation.`}
              className={`relative w-full h-[360px] sm:h-[380px] text-left cursor-pointer transition-transform duration-500 transform-style-3d focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-pine)] rounded-2xl ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front Face */}
              <div className="absolute inset-0 backface-hidden bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12">
                <div className="sm:col-span-6 h-48 sm:h-full bg-[#f4f1ea] border-b sm:border-b-0 sm:border-r border-[var(--border-hairline)]">
                  <HolidayIllustration
                    visualKey={activeCard.visualKey}
                    alt={activeCard.termEn}
                  />
                </div>
                <div className="sm:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                    <span>{activeCard.category}</span>
                    <span className="font-mono-nums">
                      {safeIndex + 1} / {deck.length}
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-3xl font-semibold text-[var(--text-primary)]">
                      {activeCard.termEn}
                    </h2>
                    <p className="font-mono-nums text-sm text-[var(--text-muted)] mt-2">
                      {activeCard.phonetic}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)]">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-pine)]">
                      <RotateCw className="w-3.5 h-3.5" />
                      Tap card to flip
                    </span>
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        speakEnglish(activeCard.termEn);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          e.stopPropagation();
                          speakEnglish(activeCard.termEn);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent-pine)] hover:text-[var(--accent-pine)]"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      Listen
                    </span>
                  </div>
                </div>
              </div>

              {/* Back Face */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-[var(--accent-pine)] text-white rounded-2xl p-8 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs text-white/75">
                  <span>Russian Translation</span>
                  <span className="font-mono-nums">Question #{activeCard.questionNumber}</span>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-white/75">{activeCard.termEn}</p>
                    <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                      {activeCard.translationRu}
                    </h2>
                  </div>

                  <div className="pt-4 border-t border-white/20 space-y-1.5">
                    <p className="text-sm sm:text-base font-medium text-white">
                      “{activeCard.exampleEn}”
                    </p>
                    <p className="text-sm text-white/80">{activeCard.exampleRu}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-white/80">
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCw className="w-3.5 h-3.5" />
                    Tap to flip back
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(activeCard.exampleEn);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        speakEnglish(activeCard.exampleEn);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-semibold"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    Read Example
                  </span>
                </div>
              </div>
            </button>
          </div>

          {/* Deck Controls */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={handlePrev}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-pine)] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="font-mono-nums text-xs text-[var(--text-muted)]">
              Card {safeIndex + 1} of {deck.length}
            </span>

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[42px] px-4 py-2 rounded-lg bg-[var(--accent-pine)] hover:bg-[var(--accent-pine-hover)] text-white text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </section>
      )}

      {/* Browsable Reference Grid of all filtered terms */}
      <section className="pt-8 border-t border-[var(--border-hairline)]">
        <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)] mb-5">
          Word List ({deck.length})
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {deck.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveIndex(idx);
                setFlipped(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`text-left bg-[var(--bg-surface)] border rounded-xl overflow-hidden transition-colors cursor-pointer ${
                idx === safeIndex
                  ? 'border-[var(--accent-pine)]'
                  : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="h-32 bg-[#f4f1ea] border-b border-[var(--border-hairline)]">
                <HolidayIllustration visualKey={item.visualKey} alt={item.termEn} />
              </div>
              <div className="p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-base font-semibold text-[var(--text-primary)] truncate">
                    {item.termEn}
                  </span>
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Pronounce ${item.termEn}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      speakEnglish(item.termEn);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        e.stopPropagation();
                        speakEnglish(item.termEn);
                      }
                    }}
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent-pine)] rounded"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </span>
                </div>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                  {item.translationRu}
                </p>
                <p className="font-mono-nums text-[11px] text-[var(--text-muted)] mt-1">
                  {item.phonetic}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
