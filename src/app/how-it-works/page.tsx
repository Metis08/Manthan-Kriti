
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, GitPullRequest, Search, FileText } from 'lucide-react';

const steps = [
  {
    icon: GitPullRequest,
    title: '1. Connect Your Repository',
    description: 'Start by connecting your GitHub repository. Code Insights securely analyzes your codebase without storing your code, focusing only on metadata and structure.',
  },
  {
    icon: Search,
    title: '2. AI Analysis Engine',
    description: 'Our advanced AI models, powered by Genkit, parse your code to understand its architecture, identify patterns, and detect potential issues or areas for improvement.',
  },
  {
    icon: FileText,
    title: '3. Generate Insights & Docs',
    description: 'Based on the analysis, the system generates comprehensive documentation, provides high-level summaries, and prepares to answer your specific questions.',
  },
  {
    icon: Bot,
    title: '4. Interact with Your Codebase',
    description: 'Use the Q&A feature to ask questions, browse the generated documentation, and gain a deeper understanding of your project than ever before.',
  },
];


export default function HowItWorksPage() {
  return (
    <main className="flex-1">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                How It Works
              </div>
              <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                A Simple, Powerful Process
              </h1>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Our platform is designed to be intuitive and powerful, transforming complex codebases into understandable insights in just a few steps.
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-4xl gap-8 py-12 md:grid-cols-2 md:gap-12">
            {steps.map((step, index) => (
                <div key={index} className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <step.icon className="h-6 w-6" />
                    </div>
                    <div className="grid gap-1">
                        <h3 className="text-xl font-bold">{step.title}</h3>
                        <p className="text-muted-foreground">{step.description}</p>
                    </div>
                </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
