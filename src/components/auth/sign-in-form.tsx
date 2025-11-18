
'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState, useEffect } from 'react';

export function SignInForm({ onSwitchToSignUp }: { onSwitchToSignUp: (email: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { auth } = useFirebase();
  const { toast } = useToast();

  useEffect(() => {
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Authentication Failed',
        description: error,
      });
      setError(null); // Reset error after showing toast
    }
  }, [error, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) return;

    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Let onAuthStateChanged handle the redirect.
    } catch (e: any) {
      let errorMessage = 'An unexpected error occurred.';
      if (e instanceof FirebaseError) {
        switch (e.code) {
          case 'auth/user-not-found':
          case 'auth/invalid-credential':
            errorMessage = 'No account found with this email. Please sign up.';
            onSwitchToSignUp(email);
            break;
          case 'auth/wrong-password':
            errorMessage = 'Invalid password. Please try again.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'Please enter a valid email address.';
            break;
          default:
            errorMessage = 'Failed to sign in. Please try again.';
        }
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-2">
        <Label htmlFor="email-signin">Email</Label>
        <Input
            id="email-signin"
            type="email"
            placeholder="m@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
        />
        </div>
        <div className="grid gap-2">
        <Label htmlFor="password-signin">Password</Label>
        <Input
            id="password-signin"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
        />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Signing In...' : 'Sign In'}
        </Button>
    </form>
  );
}
