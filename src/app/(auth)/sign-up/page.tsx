
'use client';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useFirebase } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { FirebaseError } from 'firebase/app';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import Link from 'next/link';
import { useState } from 'react';

export default function SignUpPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { auth } = useFirebase();
    const { toast } = useToast();
    
    const handleSubmit = async (e: React.FormEvent) => {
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

        try {
            await createUserWithEmailAndPassword(auth, email, password);
            // Redirect is handled by the layout
        } catch (error) {
            console.error(error);
            let errorMessage = "An unexpected error occurred.";
            if (error instanceof FirebaseError) {
              switch (error.code) {
                case 'auth/email-already-in-use':
                  errorMessage = 'This email is already in use.';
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
        } finally {
            setLoading(false);
        }
    };

  return (
    <Card className="w-full max-w-sm">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>
            Enter your email and a password to create an account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} disabled={loading} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} disabled={loading} />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </CardContent>
        <CardFooter className="text-sm">
            Already have an account?{' '}
          <Link href="/sign-in" className="ml-1 underline">
            Sign in
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
