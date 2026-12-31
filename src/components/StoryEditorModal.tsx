import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import type { StoryContent } from '../data/storyData';

interface StoryEditorModalProps {
  initialContent: StoryContent;
  onSave: (next: StoryContent) => void;
  onReset: () => void;
  onClose: () => void;
}

type EditorTab = 'hero' | 'letter' | 'months' | 'vouchers';

export function StoryEditorModal({
  initialContent,
  onSave,
  onReset,
  onClose
}: StoryEditorModalProps) {
  const [draft, setDraft] = useState<StoryContent>(() =>
    JSON.parse(JSON.stringify(initialContent))
  );
  const [tab, setTab] = useState<EditorTab>('hero');
  const [selectedMonth, setSelectedMonth] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);

  const month = draft.months[selectedMonth];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020408]/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Customize Rahat and Suhana story"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E6C27A]/30 bg-[#080d1a]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E6C27A]/16 px-5 py-4">
          <div>
            <h2 className="font-display text-xl font-medium text-[#F5EFE2]">
              Customize Your 2027 Tribute
            </h2>
            <p className="font-ui text-xs text-[#E6EBF5]/58">
              Saved directly in this browser’s local storage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#E6EBF5]/75 hover:bg-white/10 hover:text-[#F5D693]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 px-5 py-2.5">
          {(
            [
              { id: 'hero', label: 'Opening' },
              { id: 'letter', label: 'Letter' },
              { id: 'months', label: 'Months' },
              { id: 'vouchers', label: 'Vouchers' }
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`font-ui min-h-[38px] shrink-0 rounded-lg px-3.5 text-xs font-medium transition-colors ${
                tab === t.id
                  ? 'bg-[#E6C27A] text-[#0A0C12]'
                  : 'text-[#E6EBF5]/72 hover:bg-white/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {tab === 'hero' && (
            <>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Opening Eyebrow
                </label>
                <input
                  type="text"
                  value={draft.openingEyebrow}
                  onChange={(e) => setDraft({ ...draft, openingEyebrow: e.target.value })}
                  className="font-ui mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-sm text-[#F5EFE2]"
                />
              </div>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Entry Screen Line
                </label>
                <textarea
                  rows={2}
                  value={draft.openingLine}
                  onChange={(e) => setDraft({ ...draft, openingLine: e.target.value })}
                  className="font-serif-body mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-base text-[#F5EFE2]"
                />
              </div>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Central Midnight Message
                </label>
                <textarea
                  rows={4}
                  value={draft.centralMessage}
                  onChange={(e) => setDraft({ ...draft, centralMessage: e.target.value })}
                  className="font-serif-body mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-base text-[#F5EFE2]"
                />
              </div>
            </>
          )}

          {tab === 'letter' && (
            <>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Salutation
                </label>
                <input
                  type="text"
                  value={draft.letterSalutation}
                  onChange={(e) => setDraft({ ...draft, letterSalutation: e.target.value })}
                  className="font-serif-body mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-base text-[#F5EFE2]"
                />
              </div>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Letter Body (blank line separates paragraphs)
                </label>
                <textarea
                  rows={10}
                  value={draft.letterParagraphs.join('\n\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      letterParagraphs: e.target.value
                        .split(/\n{2,}/)
                        .map((p) => p.trim())
                        .filter(Boolean)
                    })
                  }
                  className="font-serif-body mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-base leading-relaxed text-[#F5EFE2]"
                />
              </div>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Signature
                </label>
                <input
                  type="text"
                  value={draft.letterSignature}
                  onChange={(e) => setDraft({ ...draft, letterSignature: e.target.value })}
                  className="font-script mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2 text-xl text-[#F5D693]"
                />
              </div>
            </>
          )}

          {tab === 'months' && month && (
            <>
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
                {draft.months.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setSelectedMonth(idx)}
                    className={`font-ui min-h-[36px] shrink-0 rounded-lg px-3 text-xs ${
                      idx === selectedMonth
                        ? 'bg-[#E6C27A]/25 text-[#F5D693]'
                        : 'bg-white/5 text-[#E6EBF5]/70'
                    }`}
                  >
                    {m.monthShort}
                  </button>
                ))}
              </div>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  {month.dateLabel} — Title
                </label>
                <input
                  type="text"
                  value={month.title}
                  onChange={(e) => {
                    const nextMonths = [...draft.months];
                    nextMonths[selectedMonth] = { ...month, title: e.target.value };
                    setDraft({ ...draft, months: nextMonths });
                  }}
                  className="font-ui mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-sm text-[#F5EFE2]"
                />
              </div>
              <div>
                <label className="font-ui block text-xs text-[#E6C27A]">
                  Memory Note
                </label>
                <textarea
                  rows={5}
                  value={month.note}
                  onChange={(e) => {
                    const nextMonths = [...draft.months];
                    nextMonths[selectedMonth] = { ...month, note: e.target.value };
                    setDraft({ ...draft, months: nextMonths });
                  }}
                  className="font-serif-body mt-1.5 w-full rounded-xl border border-[#E6C27A]/25 bg-[#05070E] px-3.5 py-2.5 text-base text-[#F5EFE2]"
                />
              </div>
            </>
          )}

          {tab === 'vouchers' && (
            <div className="space-y-5">
              {draft.vouchers.map((v, idx) => (
                <div
                  key={v.id}
                  className="space-y-2 rounded-xl border border-white/10 p-4"
                >
                  <p className="font-ui text-xs text-[#E6C27A]">{v.number}</p>
                  <input
                    type="text"
                    value={v.title}
                    onChange={(e) => {
                      const next = [...draft.vouchers];
                      next[idx] = { ...v, title: e.target.value };
                      setDraft({ ...draft, vouchers: next });
                    }}
                    className="font-ui w-full rounded-lg border border-[#E6C27A]/20 bg-[#05070E] px-3 py-2 text-sm text-[#F5EFE2]"
                  />
                  <textarea
                    rows={2}
                    value={v.description}
                    onChange={(e) => {
                      const next = [...draft.vouchers];
                      next[idx] = { ...v, description: e.target.value };
                      setDraft({ ...draft, vouchers: next });
                    }}
                    className="font-serif-body w-full rounded-lg border border-[#E6C27A]/20 bg-[#05070E] px-3 py-2 text-base text-[#F5EFE2]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6C27A]/16 px-5 py-4">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="font-ui inline-flex min-h-[44px] items-center gap-1.5 text-xs text-[#D9A7A0] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset defaults</span>
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onReset();
                  onClose();
                }}
                className="font-ui min-h-[44px] text-xs font-semibold text-[#D9A7A0] hover:underline"
              >
                Confirm reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="font-ui min-h-[44px] text-xs text-[#E6EBF5]/70 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="font-ui min-h-[44px] rounded-full border border-white/15 px-5 text-xs font-medium text-[#E6EBF5] hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onSave(draft);
                onClose();
              }}
              className="font-ui min-h-[44px] rounded-full bg-[#E6C27A] px-6 text-xs font-semibold text-[#0A0C12] hover:bg-[#F5D693]"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
