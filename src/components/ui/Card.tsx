'use client';

interface CardProps {
  children: React.ReactNode;
  variant?: 'elevated' | 'outlined' | 'filled';
  padding?: 'none' | 'small' | 'medium' | 'large';
  className?: string;
  onClick?: () => void;
}

export function Card({
  children,
  variant = 'elevated',
  padding = 'medium',
  className = '',
  onClick,
}: CardProps) {
  const baseStyles = 'bg-card-bg rounded-xl transition-all duration-200';

  const variantStyles = {
    elevated: 'card-shadow',
    outlined: 'border border-card-border',
    filled: 'bg-gray-50',
  };

  const paddingStyles = {
    none: '',
    small: 'p-3',
    medium: 'p-4',
    large: 'p-6',
  };

  const clickableStyles = onClick ? 'cursor-pointer hover:shadow-md active:scale-[0.98]' : '';

  return (
    <div
      className={`${baseStyles} ${variantStyles[variant]} ${paddingStyles[padding]} ${clickableStyles} ${className}`}
      onClick={onClick}
    >
      {children}
    </div>
  );
}