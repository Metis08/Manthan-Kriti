
import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import Link from 'next/link';
import { Triangle } from 'lucide-react';
import { Button } from '@/components/ui/button';


export const metadata: Metadata = {
  title: 'Code Insights',
  description: 'AI-Powered Code Analysis and Documentation',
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
        <FirebaseClientProvider>
          <div className="flex flex-col min-h-screen">
            <header className="px-4 lg:px-6 h-16 flex items-center bg-background/80 backdrop-blur-sm border-b z-20 sticky top-0">
              <Link href="/" className="flex items-center justify-center gap-2">
                <Triangle className="h-6 w-6 text-primary" />
                <span className="font-headline text-lg font-semibold">Code Insights</span>
              </Link>
              <nav className="ml-auto hidden md:flex items-center gap-4 sm:gap-6">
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
                <Link
                  href="/sign-in"
                  className="text-sm font-medium hover:underline underline-offset-4"
                >
                  Sign In
                </Link>
                <Button asChild>
                  <Link href="/sign-up">Sign Up</Link>
                </Button>
              </nav>
              <div className="ml-auto md:hidden">
                  <SidebarTrigger />
              </div>
            </header>
            {children}
            <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
              <p className="text-xs text-muted-foreground">
                &copy; {new Date().getFullYear()} Code Insights. All rights reserved.
              </p>
              <nav className="sm:ml-auto flex gap-4 sm:gap-6">
                <Link href="#" className="text-xs hover:underline underline-offset-4">
                  Terms of Service
                </Link>
                <Link href="#" className="text-xs hover:underline underline-offset-4">
                  Privacy
                </Link>
              </nav>
            </footer>
          </div>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}

function SidebarTrigger() {
    // This is a placeholder, it will be implemented along with the sidebar
    // For now it will just be a button that does nothing
    return <Button variant="ghost" size="icon" className="md:hidden"><Triangle /></Button>
}
