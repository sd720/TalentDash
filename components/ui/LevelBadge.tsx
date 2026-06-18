import { Level } from '@/types';
import { LEVEL_BADGE_COLORS, LEVEL_DISPLAY } from '@/lib/constants';

interface LevelBadgeProps {
  level: Level;
  size?: 'sm' | 'md';
}

export default function LevelBadge({ level, size = 'md' }: LevelBadgeProps) {
  const colors = LEVEL_BADGE_COLORS[level] || 'bg-gray-100 text-gray-700 ring-gray-200';
  const label = LEVEL_DISPLAY[level] || level;

  const sizeClasses = size === 'sm'
    ? 'px-2 py-0.5 text-[11px]'
    : 'px-2.5 py-0.5 text-xs';

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold ring-1 ring-inset tracking-wide ${sizeClasses} ${colors}`}
    >
      {label}
    </span>
  );
}
