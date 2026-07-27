import { create } from 'zustand';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  permissions: string[];
  active?: boolean;
  isUltimate?: boolean;
}

const ACCESS_TOKEN_KEY = 'accessToken';
const AUTH_USER_KEY = 'authUser';

interface AuthState {
  accessToken: string | null;
  user: AuthUser | null;
  isAuthLoading: boolean;

  setAuthLoading: (value: boolean) => void;
  setSession: (accessToken: string, user: AuthUser) => void;
  clearSession: () => void;
  hydrateSession: () => boolean;
  isAuthenticated: () => boolean;
  hasPermission: (permission: string) => boolean;
  isAdmin: () => boolean;
}

const readStoredSession = (): { accessToken: string; user: AuthUser } | null => {
  const accessToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  const userJson = sessionStorage.getItem(AUTH_USER_KEY);

  if (!accessToken || !userJson) return null;

  try {
    const user = JSON.parse(userJson) as AuthUser;
    return { accessToken, user };
  } catch {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_USER_KEY);
    return null;
  }
};

export const useAuthStore = create<AuthState>()((set, get) => ({
  isAuthLoading: true,
  accessToken: null,
  user: null,

  setAuthLoading: (value) => set({ isAuthLoading: value }),

  setSession: (accessToken, user) => {
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    sessionStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    set({ accessToken, user });
  },

  clearSession: () => {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(AUTH_USER_KEY);
    set({
      accessToken: null,
      user: null,
      isAuthLoading: false,
    });
  },

  hydrateSession: () => {
    const stored = readStoredSession();

    if (!stored) {
      set({
        accessToken: null,
        user: null,
        isAuthLoading: false,
      });
      return false;
    }

    set({
      accessToken: stored.accessToken,
      user: stored.user,
      isAuthLoading: false,
    });

    return true;
  },

  isAuthenticated: () => !!get().accessToken,

  hasPermission: (permission) => {
    const permissions = get().user?.permissions ?? [];
    if (permissions.includes('ADMIN')) return true;
    return permissions.includes(permission);
  },

  isAdmin: () => get().hasPermission('ADMIN'),
}));
