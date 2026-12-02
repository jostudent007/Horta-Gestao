import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { storageService } from '../services/storageService';
import type { Person } from '../types';
import { getPermissions, type UserPermissions } from '../utils/permissions';
import { useHorta } from './HortaContext';

interface AuthContextValue {
  currentUser: Person | null;
  permissions: UserPermissions;
  availableProfiles: Person[];
  loginWithEmail: (email: string, password: string) => { ok: boolean; error?: string };
  loginAsProfile: (personId: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data, showToast } = useHorta();
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    storageService.loadSessionUserId(),
  );

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    return data.people.find((p) => p.id === sessionUserId) ?? null;
  }, [data.people, sessionUserId]);

  const permissions = useMemo(() => getPermissions(currentUser), [currentUser]);

  const loginAsProfile = useCallback(
    (personId: string) => {
      const target = data.people.find((p) => p.id === personId);
      if (!target) return;
      setSessionUserId(target.id);
      storageService.saveSessionUserId(target.id);
      showToast(`Sessão ativa como ${target.name} (${target.roles.join(' + ')}).`);
    },
    [data.people, showToast],
  );

  const loginWithEmail = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password.trim()) {
        return { ok: false, error: 'Informe e-mail e senha para entrar.' };
      }

      const found = data.people.find((p) => p.email.toLowerCase() === cleanEmail);
      if (!found) {
        return {
          ok: false,
          error:
            'E-mail não encontrado na base de demonstração. Use um dos perfis rápidos abaixo.',
        };
      }

      setSessionUserId(found.id);
      storageService.saveSessionUserId(found.id);
      showToast(`Bem-vindo(a), ${found.name}!`);
      return { ok: true };
    },
    [data.people, showToast],
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    storageService.saveSessionUserId(null);
    showToast('Você saiu da conta.');
  }, [showToast]);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      permissions,
      availableProfiles: data.people,
      loginWithEmail,
      loginAsProfile,
      logout,
    }),
    [currentUser, permissions, data.people, loginWithEmail, loginAsProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser utilizado dentro de <AuthProvider>');
  }
  return ctx;
}
