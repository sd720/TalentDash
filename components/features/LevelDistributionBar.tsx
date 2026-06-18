import { Level } from '@/types';

interface LevelDistributionBarProps {
  distribution: Partial<Record<Level, number>>;
  total: number;
}

const LEVEL_COLORS: Partial<Record<Level, string>> = {
  L3: '#94a3b8',    // slate-400
  L4: '#60a5fa',    // blue-400
  L5: '#818cf8',    // indigo-400
  L6: '#c084fc',    // purple-400
  SDE_I: '#94a3b8',
  SDE_II: '#60a5fa',
  SDE_III: '#818cf8',
  STAFF: '#c084fc',
  PRINCIPAL: '#1e3a8a',
  IC4: '#60a5fa',
  IC5: '#818cf8',
};

const LEVEL_LABELS: Partial<Record<Level, string>> = {
  L3: 'L3', L4: 'L4', L5: 'L5', L6: 'L6',
  SDE_I: 'SDE-I', SDE_II: 'SDE-II', SDE_III: 'SDE-III',
  STAFF: 'Staff', PRINCIPAL: 'Principal', IC4: 'IC4', IC5: 'IC5',
};

export default function LevelDistributionBar({ distribution, total }: LevelDistributionBarProps) {
  if (total === 0) return null;

  const entries = Object.entries(distribution) as [Level, number][];
  entries.sort((a, b) => (b[1] || 0) - (a[1] || 0));

  return (
    <div className="space-y-3">
      {/* Stacked bar */}
      <div className="flex h-3 w-full rounded-full overflow-hidden bg-[#EBEBEB]">
        {entries.map(([level, count]) => {
          const pct = (count / total) * 100;
          return (
            <div
              key={level}
              style={{
                width: `${pct}%`,
                backgroundColor: LEVEL_COLORS[level] || '#94a3b8',
              }}
              title={`${LEVEL_LABELS[level]}: ${count} (${pct.toFixed(1)}%)`}
              className="transition-all duration-300"
            />
          );
        })}
      </div>
      {/* Legend */}
      <div className="flex flex-wrap gap-3">
        {entries.map(([level, count]) => {
          const pct = ((count / total) * 100).toFixed(0);
          return (
            <div key={level} className="flex items-center gap-1.5">
              <div
                className="w-2.5 h-2.5 rounded-sm flex-shrink-0"
                style={{ backgroundColor: LEVEL_COLORS[level] || '#94a3b8' }}
              />
              <span className="text-[12px] text-[#484848] font-medium">
                {LEVEL_LABELS[level]}
              </span>
              <span className="text-[12px] text-[#717171]">
                {count} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
