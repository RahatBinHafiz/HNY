export interface MemoryChapter {
  id: string;
  monthIndex: number; // 0 = March ... 9 = December
  monthShort: string;
  dateLabel: string;
  chapterLabel: string;
  title: string;
  moonPhase:
    | 'new-crescent'
    | 'waxing-crescent'
    | 'first-quarter'
    | 'waxing-gibbous'
    | 'full'
    | 'waning-gibbous'
    | 'last-quarter'
    | 'waning-crescent'
    | 'winter-crescent'
    | 'midnight-moon';
  moonCaption: string;
  accentHex: string;
  note: string;
  whisper: string;
}

export interface VoucherItem {
  id: string;
  number: string;
  title: string;
  description: string;
  redeemHint: string;
}

export interface WishLantern {
  id: string;
  author: 'Rahat' | 'Suhana';
  text: string;
  createdAt: string;
  isStarter?: boolean;
  tint?: 'gold' | 'amber' | 'rose';
}

export interface StoryContent {
  openingEyebrow: string;
  openingLine: string;
  centralMessage: string;
  letterTitle: string;
  letterSalutation: string;
  letterParagraphs: string[];
  letterClosing: string;
  letterSignature: string;
  months: MemoryChapter[];
  vouchers: VoucherItem[];
}

export const RELATIONSHIP_START_ISO = '2026-03-17T00:00:00';
export const NEW_YEAR_TARGET_ISO = '2027-01-01T00:00:00';
export const FIRST_ANNIVERSARY_ISO = '2027-03-17T00:00:00';

export const DEFAULT_STORY_CONTENT: StoryContent = {
  openingEyebrow: 'December 31, 2026 · Almost midnight, Suhana',
  openingLine: 'Quiet rooftop lights, warm winter gold, and every moment that led us here.',
  centralMessage:
    '2026 was the year I fell for you and got to truly know you, Suhana. 2027 is the year I keep choosing you — every quiet morning, every busy day, and every 17th — starting right at midnight.',
  letterTitle: 'What 2026 Taught Me About Loving You',
  letterSalutation: 'My dearest Suhana, my Kolija,',
  letterParagraphs: [
    'Before March 17, 2026, a year was just a calendar passing quietly. Then you stepped in under a young crescent moon, and somehow every ordinary evening started carrying warmth I had never known before.',
    'If I am honest, your beauty was the spark that first caught me off guard — but staying with you, learning your sleepy voice, your sudden playful anger, the way you care deeper than you ever admit, and the way a single text from you softens my busiest day… that is what completely swallowed my heart.',
    'I still catch myself smiling like an idiot every time my phone lights up, secretly hoping it is you — even when it turns out to be the SIM company again hehe. And on November 17, when I looked at everything I had learned about you and said "Cholo Uri!", I meant it even more deeply than on day one.',
    'Tonight is not just the end of 2026. It is the doorway to our very first full calendar year side by side — with our 1st full anniversary waiting for us on March 17, 2027. Thank you for being my peace, my Diva, my favorite notification, and my home.',
    'So step into 2027 with me. I do not need perfection from the new year. I just need your hand in mine, every quiet morning, every busy afternoon, and every 17th still ahead of us.'
  ],
  letterClosing: 'With everything in me, tonight and always,',
  letterSignature: '— Always yours baby, Rahat',
  months: [
    {
      id: 'mar-2026',
      monthIndex: 0,
      monthShort: 'Mar',
      dateLabel: 'March 17, 2026',
      chapterLabel: 'Chapter 01 · The First Page',
      title: 'Under a Quiet Crescent Moon',
      moonPhase: 'new-crescent',
      moonCaption: 'Young Crescent',
      accentHex: '#E6C27A',
      note: 'The confession that split life cleanly into two chapters: before Suhana, and forever with Suhana. One nervous sentence, one quiet yes, and the entire night sky suddenly felt closer.',
      whisper: 'Where my favorite story began.'
    },
    {
      id: 'apr-2026',
      monthIndex: 1,
      monthShort: 'Apr',
      dateLabel: 'April 17, 2026',
      chapterLabel: 'Chapter 02 · Month 1',
      title: 'Learning Your Smile',
      moonPhase: 'waxing-crescent',
      moonCaption: 'Waxing Crescent',
      accentHex: '#F5D693',
      note: 'Our very first 17th. I started noticing the tiny details nobody else sees — the exact pause before you laugh, the softness in your voice when you are tired, and how fast hours disappeared whenever we talked.',
      whisper: 'Every notification suddenly mattered.'
    },
    {
      id: 'may-2026',
      monthIndex: 2,
      monthShort: 'May',
      dateLabel: 'May 17, 2026',
      chapterLabel: 'Chapter 03 · Month 2',
      title: 'Late-Night Conversations',
      moonPhase: 'first-quarter',
      moonCaption: 'First Quarter',
      accentHex: '#E6C27A',
      note: 'Those nights when we swore we would sleep in ten minutes and somehow looked up to realize half the night had vanished. Even your playful anger turned into something I secretly looked forward to calming down.',
      whisper: 'Time stops politely when you talk.'
    },
    {
      id: 'jun-2026',
      monthIndex: 3,
      monthShort: 'Jun',
      dateLabel: 'June 17, 2026',
      chapterLabel: 'Chapter 04 · Month 3',
      title: 'Warmth Beyond Words',
      moonPhase: 'waxing-gibbous',
      moonCaption: 'Waxing Gibbous',
      accentHex: '#D9A7A0',
      note: 'Three months in, the butterfly rush quietly turned into something steadier and deeper. I saw your kindness up close, your attitude, your heart — and realized I wanted to be the calm place you come home to.',
      whisper: 'My favorite part of every day.'
    },
    {
      id: 'jul-2026',
      monthIndex: 4,
      monthShort: 'Jul',
      dateLabel: 'July 17, 2026',
      chapterLabel: 'Chapter 05 · Month 4',
      title: 'Infinity Love From Rahat',
      moonPhase: 'full',
      moonCaption: 'Rising Full Moon',
      accentHex: '#F5D693',
      note: 'A brighter moon every 17th, matching how much brighter you made my year. By July I knew without a single doubt that falling for you was the easiest, truest thing I had ever done.',
      whisper: 'Still choosing you without hesitation.'
    },
    {
      id: 'aug-2026',
      monthIndex: 5,
      monthShort: 'Aug',
      dateLabel: 'August 17, 2026',
      chapterLabel: 'Chapter 06 · Month 5',
      title: 'Ready to Bloom — 210 Roses',
      moonPhase: 'waning-gibbous',
      moonCaption: 'Golden Gibbous',
      accentHex: '#D9A7A0',
      note: '210 roses meant to say what ordinary sentences could not carry alone. Watching your world bloom alongside mine reminded me why you are my Suhinila, my Kolija, and my sweetest obsession.',
      whisper: '210 roses, still not enough.'
    },
    {
      id: 'sep-2026',
      monthIndex: 6,
      monthShort: 'Sep',
      dateLabel: 'September 17, 2026',
      chapterLabel: 'Chapter 07 · Month 6',
      title: 'Polaroids & Constellations',
      moonPhase: 'last-quarter',
      moonCaption: 'Half-Year Moon',
      accentHex: '#E6EBF5',
      note: 'Six full months together. Polaroids of quiet smiles, constellations mapped across our late-night sky, and holding a beating heart through a glowing screen when distance tried to test our patience.',
      whisper: 'Half a year, already a lifetime.'
    },
    {
      id: 'oct-2026',
      monthIndex: 7,
      monthShort: 'Oct',
      dateLabel: 'October 17, 2026',
      chapterLabel: 'Chapter 08 · Month 7',
      title: 'Calm in the Busiest Days',
      moonPhase: 'waning-crescent',
      moonCaption: 'Silver Crescent',
      accentHex: '#E6C27A',
      note: 'Autumn proved what I already felt: no matter how loud, exhausting, or chaotic a day gets, one single message from you brings the quiet straight back into my chest.',
      whisper: 'My peace in human form.'
    },
    {
      id: 'nov-2026',
      monthIndex: 8,
      monthShort: 'Nov',
      dateLabel: 'November 17, 2026',
      chapterLabel: 'Chapter 09 · Month 8',
      title: 'Cholo Uri! — Chosen Again',
      moonPhase: 'winter-crescent',
      moonCaption: 'Velvet Crescent',
      accentHex: '#F5D693',
      note: 'Choosing you all over again — not just on impulse, but intentionally after truly knowing you. A velvet ring box, a promise renewed, and laughing at myself for getting excited at every SIM company SMS thinking it was you.',
      whisper: 'Cholo Uri, my sweetheart.'
    },
    {
      id: 'dec-2026',
      monthIndex: 9,
      monthShort: 'Dec',
      dateLabel: 'December 17 → 31, 2026',
      chapterLabel: 'Chapter 10 · Month 9 & Tonight',
      title: "Diva's Memory & Midnight",
      moonPhase: 'midnight-moon',
      moonCaption: 'Winter Solstice Moon',
      accentHex: '#D9A7A0',
      note: 'Preserving every photo, keepsake, and quiet laugh under a golden-yellow and sapphire winter sky. Tonight we close the book on our first year — and step together into 2027, our very first full year side by side.',
      whisper: 'Next stop: March 17, 2027.'
    }
  ],
  vouchers: [
    {
      id: 'voucher-1',
      number: 'No. 01',
      title: 'One Whole Day Spoiled by Rahat',
      description: 'Your playlist, your food cravings, zero rushing, and my complete undivided attention from morning till late night.',
      redeemHint: 'Redeem anytime in 2027 · Zero expiry'
    },
    {
      id: 'voucher-2',
      number: 'No. 02',
      title: 'A Rainy-Day Coffee & Walk Date',
      description: 'Warm cups, unhurried photos, laughing at our own inside jokes, and pretending the world outside does not exist.',
      redeemHint: 'Redeem on any cozy afternoon in 2027'
    },
    {
      id: 'voucher-3',
      number: 'No. 03',
      title: 'Endless Late-Night Listening',
      description: 'Whenever a day feels heavy or your thoughts get loud, I am right there — phone charged, patient, and completely on your team.',
      redeemHint: 'Redeem unlimited times · Always valid'
    }
  ]
};

export const STARTER_LANTERNS: WishLantern[] = [
  {
    id: 'starter-anniversary',
    author: 'Rahat',
    text: 'March 17, 2027 — Our 1st Full Year Anniversary',
    createdAt: '2026-12-31T23:50:00',
    isStarter: true,
    tint: 'gold'
  },
  {
    id: 'starter-calls',
    author: 'Rahat',
    text: 'More late-night calls where hours vanish like minutes',
    createdAt: '2026-12-31T23:51:00',
    isStarter: true,
    tint: 'amber'
  },
  {
    id: 'starter-trip',
    author: 'Rahat',
    text: 'Our first unforgettable trip together — Cholo Uri!',
    createdAt: '2026-12-31T23:52:00',
    isStarter: true,
    tint: 'rose'
  },
  {
    id: 'starter-mornings',
    author: 'Rahat',
    text: 'Every quiet morning, every busy day, and every 17th',
    createdAt: '2026-12-31T23:53:00',
    isStarter: true,
    tint: 'gold'
  }
];

export const NOTIFICATION_JOKES = [
  {
    sender: 'SIM Network Offer',
    time: 'now',
    preview: 'Enjoy 5GB night data pack for only 49 Tk! Valid for 3 days.',
    isSuhana: false,
    reaction: 'Heart jumped at 120 bpm… for the SIM company again hehe.'
  },
  {
    sender: 'Suhana',
    time: 'just now',
    preview: 'Are you still awake? Look at the moon tonight.',
    isSuhana: true,
    reaction: 'Instant smile unlocked. Suddenly nothing else on the planet matters.'
  },
  {
    sender: 'Mobile Carrier Alert',
    time: 'now',
    preview: 'Friendly reminder: recharge soon to keep receiving special offers.',
    isSuhana: false,
    reaction: 'Respectfully blocked from getting my hopes up at midnight.'
  },
  {
    sender: 'Suhana · My Kolija',
    time: 'just now',
    preview: 'Happy New Year 2027, baby. Do not forget our 17th.',
    isSuhana: true,
    reaction: 'The only notification worth checking a hundred times a day.'
  },
  {
    sender: 'Weather Advisory',
    time: 'now',
    preview: 'Clear winter night sky with cool breeze after midnight.',
    isSuhana: false,
    reaction: 'Cute try, Weather App. Still waiting for my Diva.'
  },
  {
    sender: 'Suhana · Diva',
    time: 'just now',
    preview: 'Okay stop smiling at your phone and come celebrate with me.',
    isSuhana: true,
    reaction: 'Caught red-handed smiling straight into 2027.'
  }
];

export const STORAGE_KEYS = {
  STORY_CONTENT: 'rahat_suhana_2027_story_v1',
  WISH_LANTERNS: 'rahat_suhana_2027_lanterns_v1',
  VOUCHERS_REVEALED: 'rahat_suhana_2027_vouchers_v1',
  CALM_MODE: 'rahat_suhana_2027_calm_v1'
};
