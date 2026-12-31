import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart } from 'lucide-react';
import { soundEngine } from '../lib/audio';

interface NewYearLetterSectionProps {
  title: string;
  salutation: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export function NewYearLetterSection({
  title,
  salutation,
  paragraphs,
  closing,
  signature
}: NewYearLetterSectionProps) {
  const [opened, setOpened] = useState(false);

  const handleOpen = () => {
    setOpened(true);
    soundEngine.playGlassChime(0.16);
  };

  return (
    <section
      id="letter"
      className="relative z-10 border-t border-[#E6C27A]/14 bg-[#070B16] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A]">
            Written for Midnight · December 31, 2026
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-4xl">
            {title}
          </h2>
        </div>

        <div className="mt-10">
          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.div
                key="sealed"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35 }}
                className="linen-paper relative flex min-h-[280px] flex-col items-center justify-center rounded-2xl px-6 py-12 text-center sm:min-h-[320px]"
              >
                <p className="font-ui text-xs tracking-[0.2em] text-[#6d532c]">
                  Private Envelope · For Suhana
                </p>
                <p className="font-script mt-3 text-3xl text-[#2d2217] sm:text-4xl">
                  Open this just before midnight
                </p>

                <button
                  type="button"
                  onClick={handleOpen}
                  aria-label="Break wax seal and read Rahat's letter"
                  className="group mt-8 inline-flex min-h-[68px] min-w-[68px] items-center justify-center rounded-full border-2 border-[#c8a25d] bg-[#8f242c] text-[#f9e7be] shadow-[0_10px_28px_rgba(92,16,24,0.45)] transition-transform duration-200 hover:scale-105 active:scale-95"
                >
                  <Heart className="h-6 w-6 fill-current" />
                </button>

                <span className="font-ui mt-4 text-xs font-medium text-[#5c4625]">
                  Tap the wax seal to unfold
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="opened"
                initial={{ opacity: 0, y: 20, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="linen-paper relative rounded-2xl px-6 py-10 sm:px-12 sm:py-14"
              >
                <p className="font-ui text-xs tracking-[0.2em] text-[#7a5d33]">
                  December 31, 2026 · Midnight Letter
                </p>

                <p className="font-display mt-6 text-2xl font-medium text-[#1c1814]">
                  {salutation}
                </p>

                <div className="mt-6 space-y-5 font-serif-body text-[1.18rem] leading-[1.78] text-[#261f18] sm:text-[1.28rem]">
                  {paragraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>

                <div className="mt-10 border-t border-[#9a763f]/25 pt-6">
                  <p className="font-serif-body text-lg italic text-[#4a3a26]">
                    {closing}
                  </p>
                  <p className="font-script mt-2 text-3xl text-[#6e4c1d] sm:text-4xl">
                    {signature}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setOpened(false)}
                  className="font-ui mt-8 inline-flex min-h-[44px] items-center text-xs font-medium tracking-wide text-[#7a5d33] underline-offset-4 hover:underline"
                >
                  Fold back into envelope
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
