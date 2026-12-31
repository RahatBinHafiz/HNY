import { pad2, type DurationParts } from '../lib/timeUtils';

interface YearInNumbersProps {
  daysIn2026Together: number;
  monthlyAnniversaries: number;
  together: DurationParts;
  toFirstAnniversary: DurationParts;
}

export function YearInNumbers({
  daysIn2026Together,
  monthlyAnniversaries,
  together,
  toFirstAnniversary
}: YearInNumbersProps) {
  const stats = [
    {
      figure: String(daysIn2026Together),
      label: 'Days together in 2026',
      detail: 'Counted live from March 17, 2026'
    },
    {
      figure: String(monthlyAnniversaries),
      label: 'Every 17th celebrated',
      detail: 'Monthly chapters from spring into winter'
    },
    {
      figure: '∞',
      label: 'Notifications checked',
      detail: 'Hoping it was you — even when it was the SIM company'
    },
    {
      figure: '210+',
      label: 'Digital roses & 1 proposal',
      detail: 'Ready to Bloom & “Cholo Uri!” renewed Nov 17'
    }
  ];

  return (
    <section
      id="numbers"
      className="relative z-10 border-y border-[#E6C27A]/14 bg-[#060912]/90 px-5 py-20 sm:px-8 sm:py-24"
    >
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-ui text-xs tracking-[0.22em] text-[#E6C27A]">
              Since March 17, 2026
            </p>
            <h2 className="font-display mt-3 text-3xl font-medium text-[#F5EFE2] [text-wrap:balance] sm:text-4xl">
              Our 2026 in Honest Numbers
            </h2>
          </div>

          <p className="font-ui tabular-nums text-xs text-[#E6EBF5]/72 sm:text-right">
            Live total: {together.days}d {pad2(together.hours)}h {pad2(together.minutes)}m{' '}
            {pad2(together.seconds)}s
            <br />
            <span className="text-[#D9A7A0]">
              {toFirstAnniversary.isComplete
                ? '1st Anniversary arrived — March 17, 2027'
                : `${toFirstAnniversary.days} days until March 17, 2027`}
            </span>
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[#E6C27A]/18 pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => (
            <div key={item.label} className="flex flex-col">
              <span className="font-display tabular-nums text-4xl font-medium text-[#F5D693] sm:text-5xl">
                {item.figure}
              </span>
              <span className="font-ui mt-3 text-sm font-medium text-[#F5EFE2]">
                {item.label}
              </span>
              <span className="font-serif-body mt-1.5 text-base leading-snug text-[#E6EBF5]/72">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
