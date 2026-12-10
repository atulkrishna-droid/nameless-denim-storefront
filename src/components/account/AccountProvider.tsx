import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { ApiError, customerApi, isBackendUnavailable, type ApiCustomer } from '../../services/apiClient';

type AccountContextValue = {
  customer: ApiCustomer | null;
  ready: boolean;
  message: string | null;
  refresh: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (input: { name: string; email: string; phone: string; password: string; passwordConfirmation: string }) => Promise<string>;
  logout: () => Promise<void>;
};
const AccountContext = createContext<AccountContextValue | null>(null);

export function AccountProvider({ children }: PropsWithChildren) {
  const [customer, setCustomer] = useState<ApiCustomer | null>(null);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const refresh = useCallback(async () => {
    try { const result = await customerApi.current(); setCustomer(result.data.customer); setMessage(null); }
    catch (error) { setCustomer(null); setMessage(isBackendUnavailable(error) ? 'Account service is not connected. Guest shopping remains available.' : error instanceof ApiError && error.status === 401 ? null : 'We could not check your account right now.'); }
    finally { setReady(true); }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  const login = useCallback(async (email: string, password: string) => {
    const result = await customerApi.login({ email, password });
    setCustomer(result.data.customer); setMessage(null);
  }, []);
  const register = useCallback(async (input: { name: string; email: string; phone: string; password: string; passwordConfirmation: string }) => {
    const result = await customerApi.register(input);
    setCustomer(null); setMessage(result.meta.emailVerification.message);
    return result.meta.emailVerification.message;
  }, []);
  const logout = useCallback(async () => { await customerApi.logout(); setCustomer(null); setMessage(null); }, []);
  return <AccountContext.Provider value={{ customer, ready, message, refresh, login, register, logout }}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error('useAccount must be used within AccountProvider');
  return value;
}
