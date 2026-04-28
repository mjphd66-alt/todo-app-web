'use client';

import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  type?: 'text' | 'password' | 'email' | 'tel' | 'number';
  icon?: React.ReactNode;
  error?: string;
  disabled?: boolean;
  multiline?: boolean;
  rows?: number;
  maxLength?: number;
  showPasswordToggle?: boolean;
  className?: string;
}

export function Input({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  icon,
  error,
  disabled = false,
  multiline = false,
  rows = 3,
  maxLength,
  showPasswordToggle = false,
  className = '',
}: InputProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const inputType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type;

  const baseStyles = 'w-full bg-card-bg border-2 rounded-xl px-4 py-3 text-text-primary placeholder:text-text-muted transition-all duration-200 outline-none';

  const stateStyles = error
    ? 'border-error focus:border-error'
    : isFocused
    ? 'border-primary'
    : 'border-card-border hover:border-gray-300';

  const containerStyles = `relative ${className}`;

  if (multiline) {
    return (
      <div className={containerStyles}>
        {label && (
          <label className="block text-sm font-medium text-text-secondary mb-2">
            {label}
          </label>
        )}
        <textarea
          className={`${baseStyles} ${stateStyles} resize-none`}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          rows={rows}
          maxLength={maxLength}
        />
        {error && (
          <p className="text-error text-sm mt-1">{error}</p>
        )}
      </div>
    );
  }

  return (
    <div className={containerStyles}>
      {label && (
        <label className="block text-sm font-medium text-text-secondary mb-2">
          {label}
        </label>
      )}
      <div className={`relative flex items-center ${baseStyles} ${stateStyles}`}>
        {icon && (
          <span className="text-text-muted mr-3">{icon}</span>
        )}
        <input
          type={inputType}
          className="w-full bg-transparent outline-none text-text-primary placeholder:text-text-muted"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          maxLength={maxLength}
        />
        {showPasswordToggle && (
          <button
            type="button"
            className="text-text-muted ml-2 tap-highlight"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {error && (
        <p className="text-error text-sm mt-1">{error}</p>
      )}
    </div>
  );
}