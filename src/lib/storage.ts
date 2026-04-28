// localStorage wrapper for web (replaces SecureStore from mobile)
import { STORAGE_KEYS } from './theme';

export const storage = {
  get: (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  set: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value);
    } catch {
      console.error('Failed to save to localStorage');
    }
  },

  remove: (key: string): void => {
    try {
      localStorage.removeItem(key);
    } catch {
      console.error('Failed to remove from localStorage');
    }
  },

  clear: (): void => {
    try {
      localStorage.clear();
    } catch {
      console.error('Failed to clear localStorage');
    }
  },

  // Auth-specific methods
  getToken: (): string | null => storage.get(STORAGE_KEYS.auth_token),
  setToken: (token: string): void => storage.set(STORAGE_KEYS.auth_token, token),
  removeToken: (): void => storage.remove(STORAGE_KEYS.auth_token),

  getRefreshToken: (): string | null => storage.get(STORAGE_KEYS.refresh_token),
  setRefreshToken: (token: string): void => storage.set(STORAGE_KEYS.refresh_token, token),
  removeRefreshToken: (): void => storage.remove(STORAGE_KEYS.refresh_token),

  getUser: (): any | null => {
    const userStr = storage.get(STORAGE_KEYS.user);
    if (userStr) {
      try {
        return JSON.parse(userStr);
      } catch {
        return null;
      }
    }
    return null;
  },

  setUser: (user: any): void => {
    storage.set(STORAGE_KEYS.user, JSON.stringify(user));
  },

  removeUser: (): void => storage.remove(STORAGE_KEYS.user),

  clearAuth: (): void => {
    storage.removeToken();
    storage.removeRefreshToken();
    storage.removeUser();
  },
};