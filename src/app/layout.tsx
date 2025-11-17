
'use client';
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AuthContext, useAuth } from '@/hooks/use-auth';
import { useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

// This is a mock auth provider.
// In a real app, you would integrate with Firebase Auth.
function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<{uid: string, email: string | null} | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check for a mock user in localStorage
    const mockUser = localStorage.getItem('mockUser');
    if (mockUser) {
      setUser(JSON.parse(mockUser));
    }
    setLoading(false);
  }, []);

  const signIn = (email: string) => {
    setLoading(true);
    setTimeout(() => {
      const newUser = { uid: 'mock-uid-123', email };
      localStorage.setItem('mockUser', JSON.stringify(newUser));
      setUser(newUser);
      setLoading(false);
      router.push('/repositories');
    }, 500);
  };

  const signUp = (email: string) => {
    setLoading(true);
    setTimeout(() => {
      const newUser = { uid: 'mock-uid-456', email };
      localStorage.setItem('mockUser', JSON.stringify(newUser));
      setUser(newUser);
      setLoading(false);
      router.push('/repositories');
    }, 500);
  };

  const signOut = () => {
    setLoading(true);
    setTimeout(() => {
      localStorage.removeItem('mockUser');
      setUser(null);
      setLoading(false);
      router.push('/sign-in');
    }, 500);
  };

  const value = { user, loading, signIn, signUp, signOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <AuthProvider>
          {children}
        </AuthProvider>
        <Toaster />
      </body>
    </html>
  );
}
