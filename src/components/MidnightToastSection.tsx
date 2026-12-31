import { useEffect, useRef, useState } from 'react';
import { Download, Heart, Sparkles, Wine } from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../lib/audio';

interface MidnightToastSectionProps {
  favoriteWish: string;
  daysTogether: number;
  onTriggerClimax: () => void;
}

export function MidnightToastSection({
  favoriteWish,
  daysTogether,
  onTriggerClimax
}: MidnightToastSectionProps) {
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toasted, setToasted] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const rafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const startHold = () => {
    setHolding(true);
    holdStartRef.current = performance.now();
    soundEngine.playHeartbeat();
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(25);
    }

    const step = (now: number) => {
      const elapsed = now - holdStartRef.current;
      const pct = Math.min(1, elapsed / 1500);
      setProgress(pct);
      if (pct >= 1) {
        setHolding(false);
        setToasted(true);
        soundEngine.playGlassChime(0.2);
        onTriggerClimax();
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate([40, 60, 80]);
        }
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  };

  const endHold = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setHolding(false);
    if (!toasted) setProgress(0);
  };

  const handleDownloadKeepsake = () => {
    setDownloading(true);
    const canvas = document.createElement('canvas');
    const w = 1080;
    const h = 1350;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setDownloading(false);
      return;
    }

    // Midnight velvet gradient background
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#070b18');
    bg.addColorStop(0.55, '#0b1224');
    bg.addColorStop(1, '#05070e');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm moon glow
    const glow = ctx.createRadialGradient(w * 0.5, 310, 20, w * 0.5, 310, 420);
    glow.addColorStop(0, 'rgba(245, 214, 147, 0.25)');
    glow.addColorStop(0.5, 'rgba(217, 167, 160, 0.08)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // Delicate starfield
    for (let i = 0; i < 140; i++) {
      const sx = Math.random() * w;
      const sy = Math.random() * (h * 0.72);
      const sr = 0.8 + Math.random() * 2.2;
      ctx.fillStyle = `rgba(245, 236, 214, ${0.18 + Math.random() * 0.65})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Double champagne hairline borders
    ctx.strokeStyle = 'rgba(230, 194, 122, 0.52)';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, w - 112, h - 112);
    ctx.strokeStyle = 'rgba(230, 194, 122, 0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(74, 74, w - 148, h - 148);

    // Crescent moon illustration
    ctx.save();
    ctx.translate(w / 2, 260);
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fillStyle = '#f5d693';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-28, -16, 76, 0, Math.PI * 2);
    ctx.fillStyle = '#090f20';
    ctx.fill();
    ctx.restore();

    // Header eyebrow
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E6C27A';
    ctx.font = '500 24px "DM Sans", sans-serif';
    ctx.fillText('OUR FIRST NEW YEAR · 2026 → 2027', w / 2, 430);

    // Names title
    ctx.fillStyle = '#F6F1E5';
    ctx.font = '500 84px "Playfair Display", Georgia, serif';
    ctx.fillText('Rahat & Suhana', w / 2, 540);

    ctx.fillStyle = '#F5D693';
    ctx.font = '600 62px "Dancing Script", cursive';
    ctx.fillText('Welcome 2027', w / 2, 628);

    // Hairline divider
    const line = ctx.createLinearGradient(w * 0.25, 690, w * 0.75, 690);
    line.addColorStop(0, 'rgba(230,194,122,0)');
    line.addColorStop(0.5, 'rgba(230,194,122,0.85)');
    line.addColorStop(1, 'rgba(230,194,122,0)');
    ctx.strokeStyle = line;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, 690);
    ctx.lineTo(w * 0.75, 690);
    ctx.stroke();

    // Story lines
    ctx.fillStyle = 'rgba(230, 235, 245, 0.88)';
    ctx.font = '400 32px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Since March 17, 2026', w / 2, 764);
    ctx.fillStyle = '#E6C27A';
    ctx.font = '500 40px "Playfair Display", Georgia, serif';
    ctx.fillText(`${daysTogether} days together & counting`, w / 2, 828);

    // Favorite wish wrapped nicely
    ctx.fillStyle = 'rgba(230, 235, 245, 0.64)';
    ctx.font = '500 21px "DM Sans", sans-serif';
    ctx.fillText('2027 WISH', w / 2, 938);

    ctx.fillStyle = '#F5EFE2';
    ctx.font = 'italic 38px "Cormorant Garamond", Georgia, serif';
    const wishText = `“${favoriteWish}”`;
    const words = wishText.split(' ');
    const lines: string[] = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > w - 220 && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    lines.slice(0, 3).forEach((ln, idx) => {
      ctx.fillText(ln, w / 2, 998 + idx * 50);
    });

    // Next milestone & timestamp
    ctx.fillStyle = '#D9A7A0';
    ctx.font = '500 24px "DM Sans", sans-serif';
    ctx.fillText('Next Milestone: 1st Full Anniversary · March 17, 2027', w / 2, 1185);

    const stamp = new Date().toLocaleString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    ctx.fillStyle = 'rgba(230, 235, 245, 0.48)';
    ctx.font = '400 20px "DM Sans", sans-serif';
    ctx.fillText(stamp, w / 2, 1236);

    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'rahat-suhana-2027-keepsake.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      setDownloading(false);
    }, 'image/png');
  };

  return (
    <section
      id="toast"
      className="relative z-10 border-t border-[#E6C27A]/14 bg-[#05070E] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A]">
          Midnight Clink & Keepsake
        </p>
        <h2 className="font-display mt-3 text-3xl font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-4xl">
          Raise a Glass to 2027
        </h2>
        <p className="font-serif-body mx-auto mt-3 max-w-xl text-lg text-[#E6EBF5]/82">
          Press and hold the champagne emblem below to share a synchronized heartbeat, warm the sky, and send twin heart fireworks overhead.
        </p>

        {/* Dual Champagne-Gold Press & Hold Button */}
        <div className="mt-10 flex flex-col items-center">
          <div className="relative flex h-44 w-44 items-center justify-center">
            {/* Progress Ring */}
            <svg
              className="absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 120 120"
              aria-hidden="true"
            >
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="rgba(230, 194, 122, 0.2)"
                strokeWidth="2.5"
              />
              <circle
                cx="60"
                cy="60"
                r="54"
                fill="none"
                stroke="#F5D693"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={339.29}
                strokeDashoffset={339.29 * (1 - (toasted ? 1 : progress))}
              />
            </svg>

            <button
              type="button"
              onPointerDown={startHold}
              onPointerUp={endHold}
              onPointerLeave={endHold}
              onPointerCancel={endHold}
              aria-label="Press and hold to toast 2027"
              className={`relative z-10 flex h-32 w-32 flex-col items-center justify-center rounded-full border border-[#E6C27A]/60 transition-transform duration-150 select-none ${
                holding ? 'scale-95 bg-[#E6C27A]/26' : 'bg-[#0B1224] hover:bg-[#E6C27A]/14'
              }`}
              style={{ touchAction: 'none' }}
            >
              {toasted ? (
                <Heart className="h-7 w-7 fill-[#D9A7A0] text-[#D9A7A0]" />
              ) : (
                <Wine className="h-7 w-7 text-[#F5D693]" />
              )}
              <span className="font-ui mt-2 text-xs font-medium tracking-wide text-[#F5EFE2]">
                {toasted ? 'Cheers!' : holding ? 'Hold…' : '2026 / 2027'}
              </span>
            </button>
          </div>

          {toasted && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-7 max-w-lg"
            >
              <p className="font-display text-2xl text-[#F5D693]">
                To my sweetheart, Kolija, Suhinila, Diva —
              </p>
              <p className="font-serif-body mt-2 text-xl leading-relaxed text-[#E6EBF5]/90">
                Here is to every quiet morning, every busy day made softer by your text, and our 1st full anniversary on March 17, 2027.
              </p>
              <button
                type="button"
                onClick={onTriggerClimax}
                className="font-ui mt-5 inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[#E6C27A] hover:text-[#F5D693]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Send another heart burst</span>
              </button>
            </motion.div>
          )}
        </div>

        <div className="gold-hairline mx-auto my-12 max-w-sm" aria-hidden="true" />

        {/* Download High-Res PNG Keepsake */}
        <div className="glass-rooftop mx-auto max-w-xl rounded-2xl p-6 sm:p-8">
          <p className="font-ui text-xs tracking-[0.2em] text-[#E6C27A]">
            High-Resolution Keepsake · 1080 × 1350 PNG
          </p>
          <p className="font-display mt-2 text-2xl text-[#F5EFE2]">
            Save Our Midnight Card
          </p>
          <p className="font-serif-body mt-2 text-base text-[#E6EBF5]/78">
            Features “Rahat & Suhana · Welcome 2027 · Since March 17, 2026”, your favorite wish, and today’s timestamp.
          </p>
          <button
            type="button"
            onClick={handleDownloadKeepsake}
            disabled={downloading}
            className="font-ui mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#E6C27A] px-7 text-sm font-semibold text-[#0A0C12] transition-colors hover:bg-[#F5D693] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>{downloading ? 'Preparing card…' : 'Download Keepsake PNG'}</span>
          </button>
        </div>

        <footer className="mt-16 border-t border-[#E6C27A]/12 pt-8 text-center">
          <p className="font-script text-2xl text-[#E6C27A]">
            Rahat × Suhana
          </p>
          <p className="font-ui mt-2 text-xs text-[#E6EBF5]/55">
            Since March 17, 2026 · Next chapter: 1st Full Year on March 17, 2027
          </p>
        </footer>
      </div>
    </section>
  );
}
