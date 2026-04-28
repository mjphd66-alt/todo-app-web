// Theme constants - matching mobile app design
export const COLORS = {
  primary: '#667eea',
  primaryEnd: '#764ba2',
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  white: '#FFFFFF',

  priority: {
    low: '#9CA3AF',
    medium: '#3B82F6',
    high: '#F59E0B',
    urgent: '#EF4444',
  },

  category: {
    work: '#3B82F6',
    study: '#8B5CF6',
    life: '#10B981',
    health: '#F59E0B',
    other: '#9CA3AF',
  },

  background: {
    light: '#F8FAFC',
    dark: '#1E293B',
  },

  card: {
    light: '#FFFFFF',
    dark: '#334155',
  },

  text: {
    primary: '#1E293B',
    secondary: '#64748B',
    light: '#FFFFFF',
    muted: '#94A3B8',
  },

  border: {
    light: '#E2E8F0',
    dark: '#475569',
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const FONT_SIZE = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 9999,
};

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const STORAGE_KEYS = {
  auth_token: 'todo_app_auth_token',
  refresh_token: 'todo_app_refresh_token',
  user: 'todo_app_user',
};