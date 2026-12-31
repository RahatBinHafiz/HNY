import { useEffect, useRef, useState } from 'react';
import { Bell, Check, MessageSquareHeart, RotateCcw } from 'lucide-react';
import { NOTIFICATION_JOKES, type VoucherItem } from '../data/storyData';
import { soundEngine } from '../lib/audio';

interface ScratchCardProps {
  voucher: VoucherItem;
  revealed: boolean;
  onReveal: () => void;
}

function ScratchVoucherCard({ voucher, revealed, onReveal }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scratchingRef = useRef(false);
  const checkedRef = useRef(false);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 360;
    const h = 210;
    canvas.width = w;
    canvas.height = h;

    // Brushed metallic champagne-gold foil
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c89e52');
    grad.addColorStop(0.28, '#f0d494');
    grad.addColorStop(0.54, '#cfa559');
    grad.addColorStop(0.8, '#e8c882');
    grad.addColorStop(1, '#aa803b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle brushed foil grain lines
    ctx.strokeStyle = 'rgba(255, 250, 230, 0.16)';
    ctx.lineWidth = 1;
    for (let y = 0; y < h; y += 3) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y + (Math.random() - 0.5) * 2);
      ctx.stroke();
    }

    // Center foil typography
    ctx.strokeStyle = 'rgba(72, 48, 12, 0.28)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    ctx.fillStyle = '#3b290e';
    ctx.font = '600 13px "DM Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(voucher.number.toUpperCase() + ' · 2027 VOUCHER', w / 2, 86);

    ctx.font = 'italic 26px "Playfair Display", Georgia, serif';
    ctx.fillText('Scratch to reveal', w / 2, 122);

    ctx.font = '500 12px "DM Sans", sans-serif';
    ctx.fillStyle = 'rgba(59, 41, 14, 0.72)';
    ctx.fillText('Drag here with finger or mouse', w / 2, 152);
  }, [revealed, voucher.number]);

  const scratchAt = (clientX: number, clientY: number) => {
    if (revealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    if (!checkedRef.current) {
      checkedRef.current = true;
      window.setTimeout(() => {
        checkedRef.current = false;
        const c = canvasRef.current;
        if (!c || revealed) return;
        const context = c.getContext('2d');
        if (!context) return;
        const data = context.getImageData(0, 0, c.width, c.height).data;
        let transparent = 0;
        const step = 16;
        let total = 0;
        for (let i = 3; i < data.length; i += 4 * step) {
          total++;
          if (data[i] < 128) transparent++;
        }
        if (total > 0 && transparent / total > 0.36) {
          soundEngine.playGlassChime(0.14);
          onReveal();
        }
      }, 140);
    }
  };

  return (
    <div className="flex flex-col">
      <div className="relative h-[210px] w-full overflow-hidden rounded-2xl border border-[#E6C27A]/32 bg-[#0B1224]">
        {/* Revealed Content Beneath Foil */}
        <div className="flex h-full flex-col justify-between p-6 text-left">
          <div>
            <p className="font-ui text-xs tracking-[0.18em] text-[#E6C27A]">
              {voucher.number} · Redeemed in 2027
            </p>
            <h4 className="font-display mt-2 text-xl font-medium text-[#F5EFE2]">
              {voucher.title}
            </h4>
            <p className="font-serif-body mt-2 text-[1.02rem] leading-snug text-[#E6EBF5]/85">
              {voucher.description}
            </p>
          </div>
          <p className="font-ui flex items-center gap-1.5 text-xs text-[#D9A7A0]">
            <Check className="h-3.5 w-3.5 shrink-0" />
            <span>{voucher.redeemHint}</span>
          </p>
        </div>

        {/* Metallic Scratch Canvas Overlay */}
        {!revealed && (
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              scratchingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!scratchingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              scratchingRef.current = false;
            }}
            onPointerLeave={() => {
              scratchingRef.current = false;
            }}
            className="absolute inset-0 h-full w-full cursor-pointer"
            style={{ touchAction: 'none' }}
            aria-label={`Scratch card for 2027 voucher ${voucher.number}`}
          />
        )}
      </div>

      {!revealed && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playGlassChime(0.14);
            onReveal();
          }}
          className="font-ui mt-2.5 inline-flex min-h-[44px] items-center justify-center self-start text-xs font-medium text-[#E6C27A] underline-offset-4 hover:underline"
        >
          Tap to reveal directly
        </button>
      )}
    </div>
  );
}

interface PlayfulMomentsSectionProps {
  vouchers: VoucherItem[];
  revealedIds: string[];
  onRevealVoucher: (id: string) => void;
  onResetVouchers: () => void;
}

export function PlayfulMomentsSection({
  vouchers,
  revealedIds,
  onRevealVoucher,
  onResetVouchers
}: PlayfulMomentsSectionProps) {
  const [jokeIdx, setJokeIdx] = useState(0);
  const [checking, setChecking] = useState(false);
  const currentJoke = NOTIFICATION_JOKES[jokeIdx];

  const handleCheckPhone = () => {
    setChecking(true);
    window.setTimeout(() => {
      const next = (jokeIdx + 1) % NOTIFICATION_JOKES.length;
      setJokeIdx(next);
      setChecking(false);
      if (NOTIFICATION_JOKES[next].isSuhana) {
        soundEngine.playGlassChime(0.14);
      }
    }, 280);
  };

  return (
    <section
      id="moments"
      className="relative z-10 border-t border-[#E6C27A]/14 bg-[#05070E] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-5xl">
        <div className="max-w-2xl">
          <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A]">
            Little Laughs & Promises
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-4xl">
            Playful Midnight Moments
          </h2>
        </div>

        {/* 1. Midnight Notification Check (Inside Joke) */}
        <div className="glass-rooftop mt-10 grid grid-cols-1 items-center gap-8 rounded-2xl p-6 sm:p-9 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-ui text-xs tracking-[0.18em] text-[#D9A7A0]">
              Our Favorite Inside Joke
            </p>
            <h3 className="font-display mt-2 text-2xl font-medium text-[#F5EFE2]">
              Midnight Notification Check
            </h3>
            <p className="font-serif-body mt-3 text-lg leading-relaxed text-[#E6EBF5]/82">
              Incoming ping… is it finally Suhana, or is the SIM company trying to break Rahat’s heart again?
            </p>

            <button
              type="button"
              onClick={handleCheckPhone}
              disabled={checking}
              className="font-ui mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#E6C27A] px-6 text-sm font-semibold text-[#0A0C12] transition-colors hover:bg-[#F5D693] disabled:opacity-60"
            >
              <Bell className="h-4 w-4" />
              <span>{checking ? 'Checking…' : 'Check Next Notification'}</span>
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#070b15] p-5 sm:p-6">
              <div className="flex items-center justify-between text-xs text-[#E6EBF5]/60">
                <span className="font-ui flex items-center gap-2 font-medium text-[#F5D693]">
                  <MessageSquareHeart className="h-4 w-4" />
                  <span>{currentJoke.sender}</span>
                </span>
                <span className="font-ui">{currentJoke.time}</span>
              </div>
              <p className="font-display mt-3 text-xl text-[#F5EFE2]">
                “{currentJoke.preview}”
              </p>
              <p
                className={`font-serif-body mt-4 border-t border-white/10 pt-3 text-base italic ${
                  currentJoke.isSuhana ? 'text-[#F5D693]' : 'text-[#D9A7A0]'
                }`}
              >
                {currentJoke.reaction}
              </p>
            </div>
          </div>
        </div>

        {/* 2. Scratch-to-Reveal 2027 Date Vouchers */}
        <div className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-2xl font-medium text-[#F5EFE2] sm:text-3xl">
                Three Promises for 2027
              </h3>
              <p className="font-serif-body mt-2 text-lg text-[#E6EBF5]/78">
                Scratch the champagne gold foil to uncover what Rahat owes you this year.
              </p>
            </div>

            {revealedIds.length > 0 && (
              <button
                type="button"
                onClick={onResetVouchers}
                className="font-ui inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-[#E6EBF5]/72 transition-colors hover:text-[#F5D693]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Re-coat cards</span>
              </button>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {vouchers.map((voucher) => (
              <ScratchVoucherCard
                key={voucher.id}
                voucher={voucher}
                revealed={revealedIds.includes(voucher.id)}
                onReveal={() => onRevealVoucher(voucher.id)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
