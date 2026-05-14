import { create } from 'zustand';
import { appStorage } from '../core/storage/storage';
import { SECURE_STORE_KEYS } from '../core/utils/constants';
import { AuthUser, UserRole } from '../entities/auth';

interface UserState {
  user: AuthUser | null;
  role: UserRole | null;
  isHydrated: boolean;
}

interface UserActions {
  bootstrap: () => Promise<void>;
  setUser: (user: AuthUser) => Promise<void>;
  updateUser: (data: Partial<AuthUser>) => Promise<void>;
  clearUser: () => Promise<void>;
}

export const useUserStore = create<UserState & UserActions>((set, get) => ({
  user: null,
  role: null,
  isHydrated: false,

  bootstrap: async () => {
    try {
      const [userStr, roleStr] = await Promise.all([
        appStorage.get(SECURE_STORE_KEYS.USER),
        appStorage.get(SECURE_STORE_KEYS.USER_ROLE),
      ]);

      set({
        user: userStr ? JSON.parse(userStr) : null,
        role: roleStr as UserRole | null,
        isHydrated: true,
      });
    } catch (error) {
      set({ isHydrated: true });
    }
  },

  setUser: async (user) => {
    await Promise.all([
      appStorage.set(SECURE_STORE_KEYS.USER, JSON.stringify(user)),
      appStorage.set(SECURE_STORE_KEYS.USER_ROLE, user.role),
    ]);
    set({ user, role: user.role });
  },

  updateUser: async (data) => {
    const currentUser = get().user;
    if (!currentUser) return;
    const updatedUser = { ...currentUser, ...data };
    await appStorage.set(SECURE_STORE_KEYS.USER, JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },

  clearUser: async () => {
    await Promise.all([
      appStorage.remove(SECURE_STORE_KEYS.USER),
      appStorage.remove(SECURE_STORE_KEYS.USER_ROLE),
    ]);
    set({ user: null, role: null });
  },
}));

import { storeResetters } from './storeResetters';
storeResetters.push(() => useUserStore.getState().clearUser());
