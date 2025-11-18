
'use client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useState, useEffect } from 'react';

export function SignUpForm({ initialEmail = '' }: { initialEmail?: string }) {
    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { auth } = useFirebase();
    const { toast } = useToast();

    useEffect(() => {
        if (initialEmail) {
            setEmail(initialEmail);
        }
    }, [initialEmail]);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!auth) return;

        if (!email || !password) {
            toast({
                variant: 'destructive',
                title: 'Sign Up Failed',
                description: 'Please enter both email and password.',
            });
            return;
        }

        setLoading(true);

        // Initiate sign-up without awaiting. The onAuthStateChanged listener
        // will handle the successful authentication and redirect.
        createUserWithEmailAndPassword(auth, email, password)
            .catch((e: any) => {
                let errorMessage = "An unexpected error occurred.";
                if (e instanceof FirebaseError) {
                  switch (e.code) {
                    case 'auth/email-already-in-use':
                      errorMessage = 'This email is already in use. Please try signing in instead.';
                      break;
                    case 'auth/weak-password':
                      errorMessage = 'The password is too weak. It must be at least 6 characters long.';
                      break;
                    case 'auth/invalid-email':
                      errorMessage = 'Please enter a valid email address.';
                      break;
                    default:
                      errorMessage = 'Failed to create an account. Please try again.';
                  }
                }
                toast({
                    variant: 'destructive',
                    title: 'Sign Up Failed',
                    description: errorMessage,
                });
            })
            .finally(() => {
                setLoading(false);
            });
    };

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
        <div className="grid gap-2">
        <Label htmlFor="email-signup">Email</Label>
        <Input id="email-signup" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} disabled={loading} />
        </div>
        <div className="grid gap-2">
        <Label htmlFor="password-signup">Password</Label>
        <Input id="password-signup" type="password" required value={password} onChange={e => setPassword(e.target.value)} disabled={loading} />
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
        {loading ? 'Creating Account...' : 'Create Account'}
        </Button>
    </form>
  );
}
