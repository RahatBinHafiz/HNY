import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { pad2, type DurationParts } from '../lib/timeUtils';

interface HeroCountdownProps {
  isAfterMidnight: boolean;
  toNewYear: DurationParts;
  together: DurationParts;
  toFirstAnniversary: DurationParts;
  centralMessage: string;
  finaleActive: boolean;
  onPreviewFinale: () => void;
  onSkyTapHint: (nx: number, ny: number) => void;
}

export function HeroCountdown({
  isAfterMidnight,
  toNewYear,
  together,
  toFirstAnniversary,
  centralMessage,
  finaleActive,
  onPreviewFinale,
  onSkyTapHint
}: HeroCountdownProps) {
  const showCelebration = isAfterMidnight || finaleActive;

  return (
    <section
      id="countdown"
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (target.closest('button, a')) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        onSkyTapHint(nx, ny);
      }}
      className="relative z-10 flex min-h-[100svh] cursor-crosshair flex-col items-center justify-center px-5 pt-24 pb-16 text-center sm:px-8 sm:pt-28"
    >
      {/* Subtle scrim ensures >= 4.5:1 contrast over bright firework flashes */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(5, 7, 14, 0.56) 0%, rgba(5, 7, 14, 0.22) 55%, rgba(5, 7, 14, 0.62) 100%)'
        }}
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto max-w-3xl"
      >
        <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A] sm:text-[13px]">
          {showCelebration
            ? 'January 1, 2027 · Our first full year begins'
            : 'December 31, 2026 · Counting down to midnight'}
        </p>

        <h1 className="font-display mt-5 text-[clamp(2.4rem,6vw,4.5rem)] leading-[1.08] font-medium tracking-tight text-[#F6F1E5] [text-wrap:balance]">
          {showCelebration ? (
            <>
              Happy New Year <span className="text-champagne-gradient">2027</span>, My Love
            </>
          ) : (
            <>
              Our First New Year:{' '}
              <span className="text-champagne-gradient">2026 → 2027</span>
            </>
          )}
        </h1>

        <p className="font-serif-body mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-[#E6EBF5]/90 sm:text-[1.3rem]">
          {centralMessage}
        </p>

        {/* Main Countdown or Live Together Counter */}
        {!showCelebration ? (
          <div className="mx-auto mt-10 max-w-xl border-y border-[#E6C27A]/25 py-6">
            <p className="font-ui text-xs tracking-[0.18em] text-[#E6EBF5]/72">
              Until January 1, 2027 · Midnight
            </p>
            <div className="mt-4 grid grid-cols-4 gap-3 sm:gap-6">
              {[
                { label: 'Days', value: String(toNewYear.days) },
                { label: 'Hours', value: pad2(toNewYear.hours) },
                { label: 'Minutes', value: pad2(toNewYear.minutes) },
                { label: 'Seconds', value: pad2(toNewYear.seconds) }
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center">
                  <span className="font-display tabular-nums text-3xl font-medium text-[#F5D693] sm:text-5xl">
                    {item.value}
                  </span>
                  <span className="font-ui mt-1 text-xs tracking-[0.14em] text-[#E6EBF5]/68">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto mt-10 grid max-w-2xl grid-cols-1 gap-6 border-y border-[#E6C27A]/28 py-6 sm:grid-cols-2 sm:gap-8">
            <div>
              <p className="font-ui text-xs tracking-[0.16em] text-[#E6C27A]">
                Every second since March 17, 2026
              </p>
              <p className="font-display tabular-nums mt-2 text-2xl text-[#F5EFE2] sm:text-3xl">
                {together.days}d {pad2(together.hours)}h {pad2(together.minutes)}m{' '}
                {pad2(together.seconds)}s
              </p>
            </div>
            <div className="sm:border-l sm:border-[#E6C27A]/22 sm:pl-8">
              <p className="font-ui text-xs tracking-[0.16em] text-[#D9A7A0]">
                1st Anniversary · March 17, 2027
              </p>
              <p className="font-display tabular-nums mt-2 text-2xl text-[#F5EFE2] sm:text-3xl">
                {toFirstAnniversary.isComplete
                  ? 'Happy 1st Year!'
                  : `${toFirstAnniversary.days}d ${pad2(toFirstAnniversary.hours)}h ${pad2(toFirstAnniversary.minutes)}m`}
              </p>
            </div>
          </div>
        )}

        {/* Primary CTA & Gentle Sky Tap Cue */}
        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <button
            type="button"
            onClick={onPreviewFinale}
            className="font-ui inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#E6C27A] px-7 py-3 text-sm font-semibold tracking-[0.04em] text-[#0A0C12] transition-all duration-200 hover:bg-[#F5D693] active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span>
              {showCelebration ? 'Replay 2027 Fireworks' : 'Celebrate 2027 Now!'}
            </span>
          </button>

          <a
            href="#archive"
            className="font-ui inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#E6C27A]/40 bg-[#0B1224]/70 px-7 py-3 text-sm font-medium text-[#F5EFE2] transition-colors hover:border-[#F5D693] hover:text-[#F5D693]"
          >
            Walk Through 2026
          </a>
        </div>

        <p className="font-ui mt-6 text-xs text-[#E6EBF5]/60">
          Tap anywhere in the midnight sky to launch a firework for Suhana
        </p>
      </motion.div>
    </section>
  );
}
