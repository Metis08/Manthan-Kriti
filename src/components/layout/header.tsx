
'use client';
import { Button } from '@/components/ui/button';
import { Triangle } from 'lucide-react';
import Link from 'next/link';
import { AuthModal } from '@/components/auth/auth-modal';
import { useState } from 'react';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

export function Header() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  return (
    <>
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:px-6">
        <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center justify-center gap-2">
              <Triangle className="h-6 w-6 text-primary" />
              <span className="font-headline text-lg font-semibold">Code Insights</span>
            </Link>
        </div>


        <div className="flex w-full items-center justify-end gap-4 md:ml-auto md:gap-2 lg:gap-4">
            <nav className="hidden md:flex items-center gap-4 sm:gap-6">
                <Link
                  href="/#features"
                  className="text-sm font-medium hover:underline underline-offset-4"
                >
                  Features
                </Link>
                <Link
                  href="/#how-it-works"
                  className="text-sm font-medium hover:underline underline-offset-4"
                >
                  How It Works
                </Link>
              </nav>

            <nav className="flex items-center gap-2">
              {!isUserLoading && user ? (
                  <Button variant="ghost" onClick={() => router.push('/repositories')}>Go to My Repos</Button>
              ) : (
                <>
                  <Button variant="ghost" onClick={() => setAuthModalOpen(true)}>Sign In</Button>
                  <Button onClick={() => setAuthModalOpen(true)}>Sign Up</Button>
                </>
              )}
            </nav>
        </div>
      </header>
    </>
  );
}
