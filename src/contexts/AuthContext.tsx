// src/contexts/AuthContext.tsx
import { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../views/login/services/authService'; 
import { LoginData } from '../views/login/services/authService';

export interface UserRoleInCompany {
  company_id: number;
  role: string;
}
export interface BaseUser {
  id: number;
  email: string;
  name: string;
  roles: string[]; 
  permisos: string[];
}

export interface AuthContextType {
  user: BaseUser | null;
  roles: UserRoleInCompany[];
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>; 
  logout: () => void;
  loading: boolean;
  token: string | null; 
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<BaseUser | null>(null);
  const [roles, setRoles] = useState<UserRoleInCompany[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const storedToken = localStorage.getItem('access_token');
    const storedRefreshToken = localStorage.getItem('refresh_token');
    const storedUser = localStorage.getItem('user');
    const storedRoles = localStorage.getItem('roles');
    
    // Solo nos autenticamos si tenemos TODOS los datos
    if (storedToken && storedRefreshToken && storedUser && storedRoles) {
      try {
        setUser(JSON.parse(storedUser));
        setRoles(JSON.parse(storedRoles));
        setToken(storedToken);
      } catch (error) {
        console.error('Error al parsear datos de sesión', error);
        logout();
      }
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const data: LoginData = await authService.loginWithCredentials(email, password);

      localStorage.setItem('access_token', data.accessToken);
      localStorage.setItem('refresh_token', data.refreshToken);
      localStorage.setItem('user', JSON.stringify(data.user));
      localStorage.setItem('roles', JSON.stringify(data.roles));

      setUser(data.user);
      setRoles(data.roles);
      setToken(data.accessToken);

    } catch (error) {
      logout();
      throw error; 
    }
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
    localStorage.removeItem('roles');
    setUser(null);
    setRoles([]);
    setToken(null);
  };

  const value = {
    user,
    roles,
    isAuthenticated: !!user && !!token,
    login,
    logout,
    loading,
    token
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};