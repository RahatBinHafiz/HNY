import { ChevronLeft, ChevronRight, Feather } from 'lucide-react';
import { motion } from 'motion/react';
import type { MemoryChapter } from '../data/storyData';
import { MemoryReel3D } from './MemoryReel3D';

interface MemoryArchiveSectionProps {
  months: MemoryChapter[];
  activeIndex: number;
  onSelectIndex: (idx: number) => void;
  calmMode: boolean;
  onEditMonth: () => void;
}

export function MemoryArchiveSection({
  months,
  activeIndex,
  onSelectIndex,
  calmMode,
  onEditMonth
}: MemoryArchiveSectionProps) {
  const current = months[activeIndex] || months[0];

  const handlePrev = () => {
    onSelectIndex(Math.max(0, activeIndex - 1));
  };
  const handleNext = () => {
    onSelectIndex(Math.min(months.length - 1, activeIndex + 1));
  };

  return (
    <section
      id="archive"
      className="relative z-10 overflow-hidden bg-[#05070E] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A]">
              March 17 → December 31, 2026
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-4xl">
              The 2026 Memory Archive
            </h2>
            <p className="font-serif-body mt-3 text-lg text-[#E6EBF5]/78">
              Drag, swipe, or tap any glass memory pane to step through each 17th that carried us here.
            </p>
          </div>

          <button
            type="button"
            onClick={onEditMonth}
            className="font-ui inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E6C27A]/30 px-4 text-xs font-medium text-[#E6C27A] transition-colors hover:border-[#F5D693] hover:text-[#F5D693]"
          >
            <Feather className="h-3.5 w-3.5" />
            <span>Customize Notes</span>
          </button>
        </div>

        {/* 3D Curved Memory Arc */}
        <div className="mt-8 rounded-2xl border border-[#E6C27A]/16 bg-[#060913]">
          <MemoryReel3D
            months={months}
            activeIndex={activeIndex}
            onSelectIndex={onSelectIndex}
            calmMode={calmMode}
          />
        </div>

        {/* Horizontal Month Selector Strip */}
        <div className="mt-6 flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrev}
            disabled={activeIndex === 0}
            aria-label="Previous month"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#E6C27A]/25 text-[#F5EFE2] transition-colors hover:border-[#F5D693] disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="no-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto px-1">
            {months.map((m, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectIndex(idx)}
                  className={`font-ui min-h-[44px] shrink-0 rounded-lg px-3.5 text-xs font-medium tracking-wide transition-colors ${
                    active
                      ? 'bg-[#E6C27A] text-[#0A0C12]'
                      : 'text-[#E6EBF5]/72 hover:bg-white/5 hover:text-[#F5D693]'
                  }`}
                >
                  {m.monthShort}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleNext}
            disabled={activeIndex === months.length - 1}
            aria-label="Next month"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border border-[#E6C27A]/25 text-[#F5EFE2] transition-colors hover:border-[#F5D693] disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Selected Chapter Readable Editorial Panel */}
        <motion.article
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="glass-rooftop mt-6 rounded-2xl p-6 sm:p-10"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-[#E6C27A]">
            <span className="font-ui">{current.chapterLabel}</span>
            <span aria-hidden="true" className="text-[#E6EBF5]/35">
              ·
            </span>
            <span className="font-ui text-[#E6EBF5]/75">{current.dateLabel}</span>
            <span aria-hidden="true" className="text-[#E6EBF5]/35">
              ·
            </span>
            <span className="font-serif-body text-sm italic text-[#D9A7A0]">
              {current.moonCaption}
            </span>
          </div>

          <h3 className="font-display mt-3 text-2xl font-medium text-[#F5EFE2] sm:text-3xl">
            {current.title}
          </h3>

          <p className="font-serif-body mt-4 max-w-3xl text-lg leading-relaxed text-[#E6EBF5]/88 sm:text-xl">
            {current.note}
          </p>

          <p className="font-script mt-6 text-xl text-[#E6C27A] sm:text-2xl">
            {current.whisper}
          </p>
        </motion.article>
      </div>
    </section>
  );
}
