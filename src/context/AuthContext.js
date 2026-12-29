import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';
import * as NativeSecureStore from 'expo-secure-store';
import { setAuthToken, setUnauthorizedHandler } from '../api/client';
import { authApi } from '../api/services';

// SECURITY: the login token is kept in SecureStore (Android Keystore / iOS Keychain),
// not in plain AsyncStorage, so other apps or a copied backup can't read it.
const TOKEN_KEY = 'aala_token';

// SecureStore has no web version; the web build (used only for quick testing) keeps the token in memory.
const memory = {};
const SecureStore =
  Platform.OS === 'web'
    ? {
        getItemAsync: async (k) => memory[k] ?? null,
        setItemAsync: async (k, v) => {
          memory[k] = v;
        },
        deleteItemAsync: async (k) => {
          delete memory[k];
        },
      }
    : NativeSecureStore;
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);

  const clear = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
  }, []);

  // On app start: if a token was saved, check it with GET /api/auth/me.
  useEffect(() => {
    setUnauthorizedHandler(() => clear());
    (async () => {
      try {
        const token = await SecureStore.getItemAsync(TOKEN_KEY);
        if (token) {
          const { user: me } = await authApi.me(token);
          setAuthToken(token);
          setUser(me);
        }
      } catch {
        await clear();
      } finally {
        setBooting(false);
      }
    })();
  }, [clear]);

  const startSession = useCallback(async ({ token, user: u }) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setAuthToken(token);
    setUser(u);
  }, []);

  const value = useMemo(
    () => ({
      user,
      booting,
      isShop: user?.role === 'staff' || user?.role === 'owner',
      isOwner: user?.role === 'owner',
      login: async (email, password) => startSession(await authApi.login(email.trim(), password)),
      register: async (data) => startSession(await authApi.register(data)),
      logout: clear,
    }),
    [user, booting, startSession, clear],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
