
import { Button } from '@/components/ui/button';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, Code, GitBranch, Terminal } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === 'user-avatar');
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="flex-1">
        <section className="w-full py-24 md:py-32 lg:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:items-center">
              <div className="space-y-4">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                  AI-Powered Development
                </div>
                <h1 className="text-4xl font-bold tracking-tighter text-primary sm:text-5xl md:text-6xl">
                  Unlock Insights from Your Codebase
                </h1>
                <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed">
                  Code Insights is an AI-powered platform that helps you
                  understand your code, generate documentation, and accelerate
                  your development workflow.
                </p>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/sign-up">
                      Get Started Free
                      <ArrowRight className="ml-2" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link href="/features">
                      Learn More
                    </Link>
                  </Button>
                </div>
              </div>
              <div className="relative">
                {heroImage && (
                  <Image
                    alt="Hero"
                    className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center sm:w-full"
                    data-ai-hint={heroImage.imageHint}
                    height="400"
                    src="https://picsum.photos/seed/1/600/400"
                    width="600"
                  />
                )}
                <div className="absolute -bottom-8 -right-8 w-48 rounded-lg bg-card p-4 shadow-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Code className="text-primary"/>
                    <h4 className="font-semibold">New Summary</h4>
                  </div>
                  <p className="text-xs text-muted-foreground">AI just analyzed your `layout.tsx` file.</p>
                </div>
              </div>

            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-background px-3 py-1 text-sm">
                  Key Features
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                  A Better Way to Understand Code
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  From intelligent code analysis to documentation generation, we
                  have you covered.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 py-12 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
              <div className="grid gap-2">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 text-primary p-2 rounded-full">
                    <Code className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">Code Analysis</h3>
                </div>
                <p className="text-muted-foreground">
                  Automatically analyze your code for quality, performance, and
                  security issues.
                </p>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 text-primary p-2 rounded-full">
                    <GitBranch className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">Repository Insights</h3>
                </div>
                <p className="text-muted-foreground">
                  Get a high-level overview of your repositories and track
                  progress over time.
                </p>
              </div>
              <div className="grid gap-2">
                <div className="flex items-center gap-3">
                  <div className="bg-primary/10 text-primary p-2 rounded-full">
                    <Terminal className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold">AI-Powered Q&A</h3>
                </div>
                <p className="text-muted-foreground">
                  Ask questions about your codebase in natural language and get
                  instant answers.
                </p>
              </div>
            </div>
            <div className="flex justify-center">
                <Button asChild>
                    <Link href="/features">
                        See All Features
                        <ArrowRight className="ml-2" />
                    </Link>
                </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
