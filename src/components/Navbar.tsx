import { Feather, Moon, Volume2, VolumeX, Wind } from 'lucide-react';

interface NavbarProps {
  soundEnabled: boolean;
  calmMode: boolean;
  onToggleSound: () => void;
  onToggleCalm: () => void;
  onOpenEditor: () => void;
}

const NAV_LINKS = [
  { href: '#countdown', label: 'Midnight' },
  { href: '#numbers', label: 'Numbers' },
  { href: '#archive', label: 'Archive' },
  { href: '#letter', label: 'Letter' },
  { href: '#moments', label: 'Moments' },
  { href: '#lanterns', label: 'Lanterns' },
  { href: '#toast', label: 'Toast' }
];

export function Navbar({
  soundEnabled,
  calmMode,
  onToggleSound,
  onToggleCalm,
  onOpenEditor
}: NavbarProps) {
  return (
    <header
      className="fixed inset-x-0 top-0 z-40 border-b border-[#E6C27A]/18"
      style={{
        backgroundColor: 'rgba(5, 7, 14, 0.84)',
        paddingTop: 'env(safe-area-inset-top)'
      }}
    >
      <div className="no-scrollbar mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 overflow-x-auto px-4 whitespace-nowrap sm:h-16 sm:gap-8 sm:px-6">
        <a
          href="#countdown"
          className="font-display shrink-0 text-base tracking-wide text-[#F5EFE2] transition-colors hover:text-[#E6C27A] sm:text-lg"
        >
          Rahat × Suhana
        </a>

        <nav
          aria-label="Page sections"
          className="flex shrink-0 items-center gap-5 sm:gap-6"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-ui inline-flex min-h-[44px] shrink-0 items-center text-[13px] font-medium tracking-wide text-[#E6EBF5]/78 transition-colors hover:text-[#F5D693]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleCalm}
            aria-pressed={calmMode}
            title={calmMode ? 'Calm mode active' : 'Enable calm mode'}
            className={`font-ui inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
              calmMode
                ? 'bg-[#E6C27A]/18 text-[#F5D693]'
                : 'text-[#E6EBF5]/78 hover:bg-white/5 hover:text-[#F5D693]'
            }`}
          >
            {calmMode ? (
              <Moon className="h-4 w-4 shrink-0" />
            ) : (
              <Wind className="h-4 w-4 shrink-0" />
            )}
            <span className="hidden sm:inline">{calmMode ? 'Calm On' : 'Calm'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
            title={soundEnabled ? 'Sound on — tap to mute' : 'Muted — tap for soft audio'}
            className={`font-ui inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors ${
              soundEnabled
                ? 'bg-[#E6C27A]/18 text-[#F5D693]'
                : 'text-[#E6EBF5]/78 hover:bg-white/5 hover:text-[#F5D693]'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenEditor}
            aria-label="Edit letter and memories"
            title="Edit letter, dates & wishes"
            className="font-ui inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[#E6C27A] transition-colors hover:bg-[#E6C27A]/12 hover:text-[#F5D693]"
          >
            <Feather className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline">Edit</span>
          </button>
        </div>
      </div>
    </header>
  );
}
