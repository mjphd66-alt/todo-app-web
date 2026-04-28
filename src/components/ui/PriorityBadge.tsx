'use client';

import { COLORS } from '@/lib/theme';

interface PriorityBadgeProps {
  priority: 'low' | 'medium' | 'high' | 'urgent';
  size?: 'small' | 'medium';
  selected?: boolean;
  onClick?: () => void;
}

const priorityLabels = {
  low: '低',
  medium: '中',
  high: '高',
  urgent: '紧急',
};

export function PriorityBadge({
  priority,
  size = 'medium',
  selected = false,
  onClick,
}: PriorityBadgeProps) {
  const color = COLORS.priority[priority];

  const sizeStyles = {
    small: 'px-2 py-1 text-xs',
    medium: 'px-3 py-1.5 text-sm',
  };

  const baseStyles = `inline-flex items-center rounded-full font-medium transition-all duration-200 ${sizeStyles[size]}`;

  const clickableStyles = onClick ? 'cursor-pointer hover:opacity-80 active:scale-95' : '';

  const selectedStyles = selected ? 'ring-2 ring-offset-2' : '';

  return (
    <span
      className={`${baseStyles} ${clickableStyles} ${selectedStyles}`}
      style={{ backgroundColor: color, color: COLORS.white }}
      onClick={onClick}
    >
      {priorityLabels[priority]}
    </span>
  );
}