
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
import { useAuth } from '@/hooks/use-auth';
import Link from 'next/link';
import { useState } from 'react';

export default function SignUpPage() {
    const [email, setEmail] = useState('');
    const { signUp, loading } = useAuth();
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        signUp(email);
    };

  return (
    <Card className="w-full max-w-sm">
      <form onSubmit={handleSubmit}>
        <CardHeader>
          <CardTitle className="text-2xl">Sign Up</CardTitle>
          <CardDescription>
            Enter your email to create an account.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={e => setEmail(e.target.value)} />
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
