import { create } from 'zustand';
import { secureStorage } from '../core/storage/storage';
import { SECURE_STORE_KEYS } from '../core/utils/constants';
import { queryClient } from '../core/query/queryClient';

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isHydrated: boolean;
  isLoading: boolean;
}

interface AuthActions {
  bootstrap: () => Promise<void>;
  login: (accessToken: string, refreshToken: string) => Promise<void>;
  /**
   * Internal logout: clears tokens.
   * To perform a full app logout and reset all stores, call `resetAllStores()`
   * from `storeResetters.ts` instead of calling this directly.
   */
  logout: (isInternal?: boolean) => Promise<void>;
}

export const useAuthStore = create<AuthState & AuthActions>((set) => ({
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isHydrated: false,
  isLoading: true,

  bootstrap: async () => {
    try {
      const [accessToken, refreshToken] = await Promise.all([
        secureStorage.get(SECURE_STORE_KEYS.ACCESS_TOKEN),
        secureStorage.get(SECURE_STORE_KEYS.REFRESH_TOKEN),
      ]);

      set({
        accessToken,
        refreshToken,
        isAuthenticated: !!accessToken && !!refreshToken,
        isHydrated: true,
        isLoading: false,
      });
    } catch {
      set({ isHydrated: true, isLoading: false, isAuthenticated: false });
    }
  },

  login: async (accessToken, refreshToken) => {
    await Promise.all([
      secureStorage.set(SECURE_STORE_KEYS.ACCESS_TOKEN, accessToken),
      secureStorage.set(SECURE_STORE_KEYS.REFRESH_TOKEN, refreshToken),
    ]);
    set({ accessToken, refreshToken, isAuthenticated: true });
  },

  logout: async (isInternal = false) => {
    // Clear tokens first.
    await Promise.all([
      secureStorage.remove(SECURE_STORE_KEYS.ACCESS_TOKEN),
      secureStorage.remove(SECURE_STORE_KEYS.REFRESH_TOKEN),
    ]);

    set({ accessToken: null, refreshToken: null, isAuthenticated: false });
    queryClient.clear();

    // If not called from the resetAllStores utility, trigger the event
    if (!isInternal) {
      const { resetAllStores } = await import('./storeResetters');
      await resetAllStores();
    }
  },
}));
