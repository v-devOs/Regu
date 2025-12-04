'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';

interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  last_access?: string;
  contact_info?: Record<string, unknown>;
}

interface TokenInfo {
  tokenId: string;
  requestCount: number;
  requestLimit: number;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  tokenInfo: TokenInfo | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [tokenInfo, setTokenInfo] = useState<TokenInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setTokenInfo(null);
    localStorage.removeItem('token');
  }, []);

  const loadUserData = useCallback(async (authToken: string) => {
    try {
      const response = await fetch('/api/user/me', {
        headers: {
          Authorization: `Bearer ${authToken}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setTokenInfo(data.tokenInfo);
      } else {
        // Token inválido o expirado
        logout();
      }
    } catch (error) {
      console.error('Error al cargar datos del usuario:', error);
      logout();
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    // Cargar token del localStorage al iniciar
    const storedToken = localStorage.getItem('token');
    if (storedToken) {
      setToken(storedToken);
      loadUserData(storedToken);
    } else {
      setIsLoading(false);
    }
  }, [loadUserData]);

  const login = async (email: string, password: string) => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al iniciar sesión');
    }

    const data = await response.json();
    setToken(data.token);
    setUser(data.user);
    setTokenInfo(data.tokenInfo);
    localStorage.setItem('token', data.token);
  };

  return (
    <AuthContext.Provider value={{ user, token, tokenInfo, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe usarse dentro de un AuthProvider');
  }
  return context;
}
