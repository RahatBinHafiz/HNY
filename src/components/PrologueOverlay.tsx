import { motion } from 'motion/react';

interface PrologueOverlayProps {
  eyebrow: string;
  line: string;
  onEnter: () => void;
}

export function PrologueOverlay({ eyebrow, line, onEnter }: PrologueOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(28, 38, 66, 0.45) 0%, #05070E 65%)'
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to 2027"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-lg"
      >
        <p className="font-ui text-xs tracking-[0.26em] text-[#E6C27A] uppercase sm:text-[13px]">
          {eyebrow}
        </p>

        <h1 className="font-display mt-6 text-4xl leading-tight font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-5xl">
          Our First New Year
        </h1>

        <p className="font-script mt-3 text-2xl text-[#E6C27A] sm:text-3xl">
          2026 → 2027
        </p>

        <p className="font-serif-body mx-auto mt-6 max-w-md text-lg leading-relaxed text-[#E6EBF5]/82 sm:text-xl">
          {line}
        </p>

        <div className="gold-hairline mx-auto my-8 w-36" aria-hidden="true" />

        <button
          type="button"
          onClick={onEnter}
          className="font-ui inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#E6C27A]/60 bg-[#E6C27A]/12 px-8 py-3 text-sm font-medium tracking-[0.08em] text-[#F5D693] transition-all duration-200 hover:border-[#F5D693] hover:bg-[#E6C27A]/22 active:scale-[0.98]"
        >
          Step Into 2027 With Me
        </button>

        <p className="font-ui mt-5 text-xs text-[#E6EBF5]/52">
          Audio starts muted · You can unmute softly anytime in the header
        </p>
      </motion.div>
    </motion.div>
  );
}
