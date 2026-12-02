import { createSeedData } from '../data/seedData';
import type { HortaData } from '../types';

const DATA_STORAGE_KEY = 'horta-ufrn-data-v1';
const SESSION_STORAGE_KEY = 'horta-ufrn-session-v1';

export const storageService = {
  loadData(): HortaData {
    try {
      const raw = window.localStorage.getItem(DATA_STORAGE_KEY);
      if (!raw) {
        const seed = createSeedData();
        window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      const parsed = JSON.parse(raw) as Partial<HortaData>;
      if (!parsed.events || !parsed.tasks || !parsed.people) {
        return this.resetData();
      }
      return parsed as HortaData;
    } catch {
      return createSeedData();
    }
  },

  saveData(data: HortaData): void {
    try {
      window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignora erro caso localStorage esteja indisponível/cheio
    }
  },

  resetData(): HortaData {
    const fresh = createSeedData();
    this.saveData(fresh);
    return fresh;
  },

  loadSessionUserId(): string | null {
    try {
      return window.localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  },

  saveSessionUserId(userId: string | null): void {
    try {
      if (userId) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, userId);
      } else {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // Ignora erro caso localStorage esteja indisponível
    }
  },
};
