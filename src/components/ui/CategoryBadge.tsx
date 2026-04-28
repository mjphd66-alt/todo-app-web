'use client';

interface CategoryBadgeProps {
  category: {
    id: string;
    name: string;
    color: string;
  };
  size?: 'small' | 'medium';
  onClick?: () => void;
}

export function CategoryBadge({
  category,
  size = 'medium',
  onClick,
}: CategoryBadgeProps) {
  const sizeStyles = {
    small: 'px-2 py-0.5 text-xs',
    medium: 'px-3 py-1 text-sm',
  };

  const baseStyles = `inline-flex items-center rounded-full font-medium transition-all duration-200 ${sizeStyles[size]}`;

  const clickableStyles = onClick ? 'cursor-pointer hover:opacity-80 active:scale-95' : '';

  return (
    <span
      className={`${baseStyles} ${clickableStyles}`}
      style={{ backgroundColor: category.color, color: '#fff' }}
      onClick={onClick}
    >
      {category.name}
    </span>
  );
}