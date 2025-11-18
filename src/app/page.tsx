
'use client'
import { Button } from '@/components/ui/button';
import { ArrowRight, Bot, Cpu, GitBranch, BookCopy, Zap, Search, FileCode2, Github } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { AuthModal } from '@/components/auth/auth-modal';
import { useState } from 'react';
import { AddRepositoryModal } from '@/components/repositories/add-repository-modal';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { getGithubRepositories } from '@/ai/flows/get-github-repositories';


const features = [
  {
    icon: GitBranch,
    title: 'Smart Repository Analysis',
    description: 'Automatically scan and index entire codebases, understanding structure, dependencies, and patterns.',
  },
  {
    icon: BookCopy,
    title: 'AI Documentation',
    description: 'Generate comprehensive documentation with code explanations, API references, and architecture diagrams.',
  },
  {
    icon: Bot,
    title: 'Interactive Q&A',
    description: 'Ask questions about any part of the codebase and get instant, context-aware answers.',
  },
  {
    icon: FileCode2,
    title: 'UI Code Generation',
    description: 'Request UI components and get production-ready code generated from your specifications.',
  },
  {
    icon: Cpu,
    title: 'Code Understanding',
    description: 'Deep semantic analysis reveals how components interact, data flows, and architectural decisions.',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Powered by cutting-edge AI models optimized for speed without sacrificing accuracy.',
  },
];

const howItWorksSteps = [
    {
      icon: Github,
      title: '1. Connect Your Repository',
      description: 'Start by connecting your GitHub repository. Code Insights securely analyzes your codebase without storing your code, focusing only on metadata and structure.',
    },
    {
      icon: Search,
      title: '2. AI Analysis Engine',
      description: 'Our advanced AI models parse your code to understand its architecture, identify patterns, and detect potential issues or areas for improvement.',
    },
    {
      icon: BookCopy,
      title: '3. Generate Insights & Docs',
      description: 'Based on the analysis, the system generates comprehensive documentation, provides high-level summaries, and prepares to answer your specific questions.',
    },
    {
      icon: Bot,
      title: '4. Interact with Your Codebase',
      description: 'Use the Q&A feature to ask questions, browse the generated documentation, and gain a deeper understanding of your project than ever before.',
    },
  ];

export default function Home() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [isRepoModalOpen, setIsRepoModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleConnectGithub = async (username: string) => {
    setIsLoading(true);
    try {
      // We are not setting the state here, just fetching to ensure the username is valid
      // and then redirecting. The repositories page will be responsible for fetching.
      // A more advanced implementation might pass the repositories as props or use a global state.
      await getGithubRepositories({ username });
      router.push(`/repositories?username=${username}`);
    } catch (error) {
      console.error("Failed to fetch repositories:", error);
      toast({
        variant: "destructive",
        title: "Error fetching repositories",
        description: "Could not fetch repositories for the given username. Please check the username and try again.",
      });
    } finally {
      setIsLoading(false);
      setIsRepoModalOpen(false);
    }
  };


  return (
    <>
      <AuthModal open={authModalOpen} onOpenChange={setAuthModalOpen} />
      <AddRepositoryModal
        isOpen={isRepoModalOpen}
        onOpenChange={setIsRepoModalOpen}
        onAddRepository={handleConnectGithub}
        isLoading={isLoading}
      />
      <div className="flex flex-col min-h-screen bg-background">
        <main className="flex-1">
          <section className="w-full py-24 md:py-32 lg:py-48 bg-grid-zinc-800/[0.2]">
            <div className="container px-4 md:px-6 flex flex-col items-center justify-center">
              <div className="flex flex-col items-center justify-center space-y-6 text-center">
                <h1 className="text-4xl font-bold tracking-tighter text-primary sm:text-6xl md:text-7xl">
                  Master Any Codebase
                </h1>
                <p className="max-w-[700px] mx-auto text-muted-foreground md:text-xl">
                  Code Insights is an AI-powered platform that helps you
                  understand your code, generate documentation, and accelerate
                  your development workflow.
                </p>
                <div className="flex flex-col gap-4 min-[400px]:flex-row justify-center">
                  <Button onClick={() => setAuthModalOpen(true)} size="lg">
                      Get Started Free
                      <ArrowRight className="ml-2" />
                  </Button>
                  <Button onClick={() => setIsRepoModalOpen(true)} size="lg" variant="outline">
                      <Github className="mr-2" />
                      Connect your GitHub
                  </Button>
                </div>
              </div>
            </div>
          </section>

          <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-background">
            <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
                  <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                      Key Features
                  </div>
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                  Everything You Need to Master Any Codebase
                  </h2>
                  <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Powerful AI tools that transform how you understand, document, and work with code.
                  </p>
              </div>
              <div className="mx-auto grid max-w-5xl items-start justify-center gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
                {features.map((feature, index) => (
                  <div key={index} className="grid gap-4 text-center items-center justify-center">
                      <div className="flex flex-col items-center gap-3 justify-center">
                          <div className="bg-primary/10 text-primary p-3 rounded-full transition-all duration-300 hover:scale-110 hover:bg-primary/20">
                              <feature.icon className="h-7 w-7" />
                          </div>
                          <h3 className="text-xl font-bold">{feature.title}</h3>
                      </div>
                      <p className="text-muted-foreground">
                          {feature.description}
                      </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section id="how-it-works" className="w-full py-12 md:py-24 lg:py-32 bg-muted/50">
              <div className="container px-4 md:px-6">
              <div className="flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-background px-3 py-1 text-sm">
                      How It Works
                  </div>
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                      A Simple, Powerful Process
                  </h2>
                  <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                      Our platform is designed to be intuitive and powerful, transforming complex codebases into understandable insights in just a few steps.
                  </p>
                  </div>
              </div>
              <div className="mx-auto grid max-w-4xl gap-8 py-12 md:grid-cols-2 md:gap-12 relative items-center">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <Image src="https://picsum.photos/seed/rocket/400/400" alt="How it works" width={400} height={400} className="rounded-full opacity-10" data-ai-hint="abstract illustration" />
                  </div>
                  {howItWorksSteps.map((step, index) => (
                      <div key={index} className="flex items-start gap-4 z-10">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary transition-all duration-300 hover:scale-110 hover:bg-primary/20">
                              <step.icon className="h-6 w-6" />
                          </div>
                          <div className="grid gap-1 text-left">
                              <h3 className="text-xl font-bold">{step.title}</h3>
                              <p className="text-muted-foreground">{step.description}</p>
                          </div>
                      </div>
                  ))}
              </div>
              </div>
          </section>

          <section className="w-full py-12 md:py-24 lg:py-32">
              <div className="container grid items-center justify-center gap-4 px-4 text-center md:px-6">
                  <div className="space-y-3">
                      <h2 className="text-3xl font-bold tracking-tighter md:text-4xl/tight">Ready to Master Your Code?</h2>
                      <p className="mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                      Start analyzing repositories, generating documentation, and building faster—all for free.
                      </p>
                  </div>
                  <div className="mx-auto w-full max-w-sm space-y-2">
                      <Button onClick={() => setAuthModalOpen(true)} size="lg" className="w-full">
                          Get Started Free
                          <ArrowRight className="ml-2" />
                      </Button>
                  </div>
              </div>
          </section>
        </main>
      </div>
    </>
  );
}
