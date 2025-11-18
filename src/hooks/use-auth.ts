
'use client';
import {
  createContext,
  useContext,
} from 'react';
import { Auth, User } from 'firebase/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  auth: Auth | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
