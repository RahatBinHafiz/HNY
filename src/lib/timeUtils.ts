import {
  FIRST_ANNIVERSARY_ISO,
  NEW_YEAR_TARGET_ISO,
  RELATIONSHIP_START_ISO
} from '../data/storyData';

export interface DurationParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isComplete: boolean;
}

export function getDurationParts(diffMs: number): DurationParts {
  const clamped = Math.max(0, diffMs);
  const totalSeconds = Math.floor(clamped / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diffMs,
    days,
    hours,
    minutes,
    seconds,
    isComplete: diffMs <= 0
  };
}

export function getMidnightSnapshot(nowMs: number = Date.now()) {
  const startMs = new Date(RELATIONSHIP_START_ISO).getTime();
  const newYearMs = new Date(NEW_YEAR_TARGET_ISO).getTime();
  const firstAnnivMs = new Date(FIRST_ANNIVERSARY_ISO).getTime();

  const together = getDurationParts(nowMs - startMs);
  const toNewYear = getDurationParts(newYearMs - nowMs);
  const toFirstAnniversary = getDurationParts(firstAnnivMs - nowMs);

  // Count completed 17th-of-month anniversaries since March 17, 2026
  const start = new Date(startMs);
  const now = new Date(nowMs);
  let monthlyAnniversaries =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  if (now.getDate() < 17) {
    monthlyAnniversaries -= 1;
  }
  monthlyAnniversaries = Math.max(0, monthlyAnniversaries);

  // Exact days together inside 2026 (capped at end of 2026 if past midnight)
  const endOf2026Ms = Math.min(nowMs, newYearMs);
  const daysIn2026Together = Math.max(0, Math.floor((endOf2026Ms - startMs) / 86400000));

  return {
    nowMs,
    isAfterMidnight: nowMs >= newYearMs,
    together,
    toNewYear,
    toFirstAnniversary,
    monthlyAnniversaries,
    daysIn2026Together
  };
}

export function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}
