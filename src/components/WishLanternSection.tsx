import { useState, type FormEvent } from 'react';
import { Flame, Trash2 } from 'lucide-react';
import type { WishLantern } from '../data/storyData';
import { soundEngine } from '../lib/audio';
import { WishLanternScene3D } from './WishLanternScene3D';

interface WishLanternSectionProps {
  lanterns: WishLantern[];
  onAddLantern: (text: string, tint: 'gold' | 'amber' | 'rose') => void;
  onDeleteLantern: (id: string) => void;
  onClearCustom: () => void;
  calmMode: boolean;
}

const SUGGESTIONS = [
  'Our first trip together',
  '1st Anniversary dinner on March 17, 2027',
  'More quiet late-night calls',
  'Sunset photos by the river'
];

export function WishLanternSection({
  lanterns,
  onAddLantern,
  onDeleteLantern,
  onClearCustom,
  calmMode
}: WishLanternSectionProps) {
  const [text, setText] = useState('');
  const [tint, setTint] = useState<'gold' | 'amber' | 'rose'>('gold');
  const [selectedId, setSelectedId] = useState<string | null>(lanterns[0]?.id ?? null);
  const [confirmClear, setConfirmClear] = useState(false);

  const selected = lanterns.find((l) => l.id === selectedId) || lanterns[0] || null;
  const customLanterns = lanterns.filter((l) => !l.isStarter);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAddLantern(trimmed, tint);
    soundEngine.playLanternRelease();
    setText('');
  };

  return (
    <section
      id="lanterns"
      className="relative z-10 border-t border-[#E6C27A]/14 bg-[#060A15] px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A]">
            Write Our Next Year Together
          </p>
          <h2 className="font-display mt-3 text-3xl font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-4xl">
            The 2027 Sky Lantern Release
          </h2>
          <p className="font-serif-body mt-3 text-lg text-[#E6EBF5]/80">
            Write a wish, a trip, or a promise for 2027. Releasing it ignites a warm sky lantern alongside the ones Rahat already lit for you.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* 3D Night Sky Viewport */}
          <div className="overflow-hidden rounded-2xl border border-[#E6C27A]/20 bg-[#050812] lg:col-span-7">
            <WishLanternScene3D
              lanterns={lanterns}
              selectedId={selectedId}
              onSelectLantern={setSelectedId}
              calmMode={calmMode}
            />

            {selected && (
              <div className="border-t border-[#E6C27A]/15 bg-[#080d1b] px-5 py-4">
                <p className="font-ui text-xs text-[#E6C27A]">
                  Lit by {selected.author}
                  {selected.isStarter ? ' · Starter lantern' : ' · Saved for 2027'}
                </p>
                <p className="font-display mt-1 text-lg text-[#F5EFE2]">
                  “{selected.text}”
                </p>
              </div>
            )}
          </div>

          {/* Wish Composer & Saved List */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="glass-rooftop rounded-2xl p-6"
            >
              <label
                htmlFor="wish-input"
                className="font-ui block text-xs font-medium tracking-[0.16em] text-[#E6C27A]"
              >
                Your 2027 Wish
              </label>

              <textarea
                id="wish-input"
                rows={3}
                maxLength={140}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Write a dream, a date idea, or a promise for us in 2027…"
                className="font-serif-body mt-3 w-full resize-none rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-4 py-3 text-lg text-[#F5EFE2] placeholder-[#E6EBF5]/40 focus:border-[#F5D693]"
              />

              <div className="mt-3 flex flex-wrap gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setText(s)}
                    className="font-ui min-h-[36px] rounded-lg border border-white/10 px-2.5 text-xs text-[#E6EBF5]/72 transition-colors hover:border-[#E6C27A]/40 hover:text-[#F5D693]"
                  >
                    {s}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2" role="group" aria-label="Lantern warmth">
                  {(
                    [
                      { key: 'gold', label: 'Gold', bg: '#E6C27A' },
                      { key: 'amber', label: 'Amber', bg: '#F5D693' },
                      { key: 'rose', label: 'Rose', bg: '#D9A7A0' }
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setTint(opt.key)}
                      aria-label={`${opt.label} lantern`}
                      aria-pressed={tint === opt.key}
                      className={`h-8 w-8 rounded-full border-2 transition-transform ${
                        tint === opt.key
                          ? 'scale-110 border-[#F6F1E5]'
                          : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: opt.bg }}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="font-ui inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E6C27A] px-5 text-sm font-semibold text-[#0A0C12] transition-colors hover:bg-[#F5D693] disabled:opacity-45"
                >
                  <Flame className="h-4 w-4" />
                  <span>Release Into 2027</span>
                </button>
              </div>
            </form>

            {/* Saved Wishes List */}
            <div className="glass-rooftop rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-ui text-xs font-medium tracking-[0.16em] text-[#E6EBF5]/78">
                  Lanterns In Our Sky ({lanterns.length})
                </h3>

                {customLanterns.length > 0 && !confirmClear && (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="font-ui min-h-[36px] text-xs text-[#D9A7A0] hover:underline"
                  >
                    Clear mine
                  </button>
                )}

                {confirmClear && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearCustom();
                        setConfirmClear(false);
                      }}
                      className="font-ui text-xs font-semibold text-[#D9A7A0] hover:underline"
                    >
                      Confirm clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="font-ui text-xs text-[#E6EBF5]/65 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              <ul className="mt-3 max-h-[210px] space-y-2 overflow-y-auto pr-1">
                {lanterns.map((l) => (
                  <li
                    key={l.id}
                    className={`flex items-start justify-between gap-2 rounded-xl px-3 py-2.5 transition-colors ${
                      selectedId === l.id ? 'bg-[#E6C27A]/14' : 'hover:bg-white/5'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(l.id)}
                      className="flex-1 text-left"
                    >
                      <span className="font-serif-body block text-base leading-snug text-[#F5EFE2]">
                        {l.text}
                      </span>
                      <span className="font-ui text-xs text-[#E6EBF5]/52">
                        {l.author}
                      </span>
                    </button>

                    {!l.isStarter && (
                      <button
                        type="button"
                        onClick={() => onDeleteLantern(l.id)}
                        aria-label={`Remove wish: ${l.text}`}
                        className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center rounded-lg text-[#E6EBF5]/55 hover:bg-white/10 hover:text-[#D9A7A0]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
