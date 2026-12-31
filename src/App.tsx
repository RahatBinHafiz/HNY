import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import {
  DEFAULT_STORY_CONTENT,
  STARTER_LANTERNS,
  STORAGE_KEYS,
  type StoryContent,
  type WishLantern
} from './data/storyData';
import { soundEngine } from './lib/audio';
import { getMidnightSnapshot } from './lib/timeUtils';
import {
  HeroMidnightScene,
  type HeroSceneHandle
} from './components/HeroMidnightScene';
import { Navbar } from './components/Navbar';
import { PrologueOverlay } from './components/PrologueOverlay';
import { HeroCountdown } from './components/HeroCountdown';
import { YearInNumbers } from './components/YearInNumbers';
import { MemoryArchiveSection } from './components/MemoryArchiveSection';
import { NewYearLetterSection } from './components/NewYearLetterSection';
import { PlayfulMomentsSection } from './components/PlayfulMomentsSection';
import { WishLanternSection } from './components/WishLanternSection';
import { MidnightToastSection } from './components/MidnightToastSection';
import { StoryEditorModal } from './components/StoryEditorModal';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const heroSceneRef = useRef<HeroSceneHandle | null>(null);
  const midnightFiredRef = useRef(false);

  const [entered, setEntered] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [calmMode, setCalmMode] = useState<boolean>(() => {
    const saved = readJson<boolean | null>(STORAGE_KEYS.CALM_MODE, null);
    if (saved !== null) return saved;
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [story, setStory] = useState<StoryContent>(() =>
    readJson<StoryContent>(STORAGE_KEYS.STORY_CONTENT, DEFAULT_STORY_CONTENT)
  );
  const [lanterns, setLanterns] = useState<WishLantern[]>(() => {
    const saved = readJson<WishLantern[] | null>(STORAGE_KEYS.WISH_LANTERNS, null);
    return saved && saved.length > 0 ? saved : STARTER_LANTERNS;
  });
  const [revealedVouchers, setRevealedVouchers] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.VOUCHERS_REVEALED, [])
  );

  const [activeMonthIdx, setActiveMonthIdx] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [finaleActive, setFinaleActive] = useState(false);
  const [snapshot, setSnapshot] = useState(() => getMidnightSnapshot());

  // Persist user customizations cleanly in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.STORY_CONTENT, JSON.stringify(story));
    } catch {
      // ignore quota errors
    }
  }, [story]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.WISH_LANTERNS, JSON.stringify(lanterns));
    } catch {
      // ignore quota errors
    }
  }, [lanterns]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.VOUCHERS_REVEALED,
        JSON.stringify(revealedVouchers)
      );
    } catch {
      // ignore quota errors
    }
  }, [revealedVouchers]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.CALM_MODE, JSON.stringify(calmMode));
    } catch {
      // ignore quota errors
    }
  }, [calmMode]);

  // Live 1-second midnight clock & automatic New Year finale trigger
  useEffect(() => {
    const prevAfter = snapshot.isAfterMidnight;
    if (prevAfter) {
      midnightFiredRef.current = true;
    }

    const interval = window.setInterval(() => {
      const next = getMidnightSnapshot();
      setSnapshot(next);
      if (next.isAfterMidnight && !midnightFiredRef.current) {
        midnightFiredRef.current = true;
        setFinaleActive(true);
        heroSceneRef.current?.triggerFinale();
      }
    }, 1000);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundEngine.setEnabled(next);
  };

  const handlePreviewFinale = () => {
    setFinaleActive(true);
    heroSceneRef.current?.triggerFinale();
  };

  const handleClimaxBurst = () => {
    window.scrollTo({ top: 0, behavior: calmMode ? 'auto' : 'smooth' });
    setFinaleActive(true);
    window.setTimeout(() => {
      heroSceneRef.current?.launchHeartBurst();
    }, 280);
  };

  const handleAddLantern = (text: string, tint: 'gold' | 'amber' | 'rose') => {
    const newItem: WishLantern = {
      id: `wish-${Date.now()}`,
      author: 'Suhana',
      text,
      createdAt: new Date().toISOString(),
      tint
    };
    setLanterns((prev) => [newItem, ...prev]);
  };

  const handleDeleteLantern = (id: string) => {
    setLanterns((prev) => prev.filter((l) => l.id !== id));
  };

  const handleClearCustomLanterns = () => {
    setLanterns(STARTER_LANTERNS);
  };

  const handleRevealVoucher = (id: string) => {
    setRevealedVouchers((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleResetVouchers = () => {
    setRevealedVouchers([]);
  };

  const favoriteWish =
    lanterns.find((l) => !l.isStarter)?.text ||
    lanterns[0]?.text ||
    'March 17, 2027 — Our 1st Full Year Anniversary';

  return (
    <MotionConfig reducedMotion={calmMode ? 'always' : 'user'}>
      <div className="relative min-h-[100svh] overflow-x-hidden bg-[#05070E] text-[#E6EBF5]">
        {/* Quiet Midnight Prologue Entry Screen */}
        <AnimatePresence>
          {!entered && (
            <PrologueOverlay
              eyebrow={story.openingEyebrow}
              line={story.openingLine}
              onEnter={() => setEntered(true)}
            />
          )}
        </AnimatePresence>

        {/* Single-Row Mobile-Friendly Header */}
        <Navbar
          soundEnabled={soundEnabled}
          calmMode={calmMode}
          onToggleSound={handleToggleSound}
          onToggleCalm={() => setCalmMode((c) => !c)}
          onOpenEditor={() => setEditorOpen(true)}
        />

        {/* Fixed Full-Bleed Hero 3D Backdrop (visible behind hero & subtle scroll transitions) */}
        <div className="pointer-events-none fixed inset-0 z-0">
          <HeroMidnightScene
            ref={heroSceneRef}
            calmMode={calmMode}
            celebrationBoost={snapshot.isAfterMidnight || finaleActive}
            className="h-full w-full"
          />
        </div>

        {/* Main Vertical Romantic Story Flow */}
        <main className="relative z-10">
          <HeroCountdown
            isAfterMidnight={snapshot.isAfterMidnight}
            toNewYear={snapshot.toNewYear}
            together={snapshot.together}
            toFirstAnniversary={snapshot.toFirstAnniversary}
            centralMessage={story.centralMessage}
            finaleActive={finaleActive}
            onPreviewFinale={handlePreviewFinale}
            onSkyTapHint={(nx, ny) => heroSceneRef.current?.launchAtNormalized(nx, ny)}
          />

          <YearInNumbers
            daysIn2026Together={snapshot.daysIn2026Together}
            monthlyAnniversaries={snapshot.monthlyAnniversaries}
            together={snapshot.together}
            toFirstAnniversary={snapshot.toFirstAnniversary}
          />

          <MemoryArchiveSection
            months={story.months}
            activeIndex={activeMonthIdx}
            onSelectIndex={setActiveMonthIdx}
            calmMode={calmMode}
            onEditMonth={() => setEditorOpen(true)}
          />

          <NewYearLetterSection
            title={story.letterTitle}
            salutation={story.letterSalutation}
            paragraphs={story.letterParagraphs}
            closing={story.letterClosing}
            signature={story.letterSignature}
          />

          <PlayfulMomentsSection
            vouchers={story.vouchers}
            revealedIds={revealedVouchers}
            onRevealVoucher={handleRevealVoucher}
            onResetVouchers={handleResetVouchers}
          />

          <WishLanternSection
            lanterns={lanterns}
            onAddLantern={handleAddLantern}
            onDeleteLantern={handleDeleteLantern}
            onClearCustom={handleClearCustomLanterns}
            calmMode={calmMode}
          />

          <MidnightToastSection
            favoriteWish={favoriteWish}
            daysTogether={snapshot.together.days}
            onTriggerClimax={handleClimaxBurst}
          />
        </main>

        {/* In-App Story Customizer Modal */}
        <AnimatePresence>
          {editorOpen && (
            <StoryEditorModal
              initialContent={story}
              onSave={(next) => setStory(next)}
              onReset={() => setStory(DEFAULT_STORY_CONTENT)}
              onClose={() => setEditorOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
