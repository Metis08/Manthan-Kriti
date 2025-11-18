
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookText, Code, FileCode2, GitBranch, LayoutTemplate, MessageCircleQuestion, Terminal } from 'lucide-react';

const features = [
  {
    icon: Code,
    title: 'AI-Powered Code Analysis',
    description: 'Get deep insights into your codebase. Our AI analyzes your code for quality, performance, and security vulnerabilities, providing actionable recommendations.',
  },
  {
    icon: BookText,
    title: 'Automatic Documentation Generation',
    description: 'Never write documentation from scratch again. Generate clear, concise, and accurate documentation for your code files with a single click.',
  },
  {
    icon: MessageCircleQuestion,
    title: 'Codebase Q&A',
    description: 'Ask questions about your codebase in natural language. Get instant, context-aware answers from our AI assistant that understands your code.',
  },
  {
    icon: GitBranch,
    title: 'Repository Insights',
    description: 'Visualize your repository\'s activity. Track commits, pull requests, and contributor activity to get a high-level overview of your project\'s health.',
  },
  {
    icon: FileCode2,
    title: 'File Explorer',
    description: 'Browse your repository files directly within the application. Navigate through your codebase with a clean and intuitive interface.',
  },
  {
    icon: LayoutTemplate,
    title: 'UI Project Generation',
    description: 'Describe the UI you want to build, and let our AI generate the initial code for you. Accelerate your frontend development process.',
  },
];

export default function FeaturesPage() {
  return (
    <main className="flex-1">
      <section className="w-full py-12 md:py-24 lg:py-32">
        <div className="container px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <div className="space-y-2">
              <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                Our Features
              </div>
              <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl">
                Everything You Need to Understand Your Code
              </h1>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                Code Insights provides a comprehensive suite of tools to help developers and teams manage, analyze, and document their codebases effectively.
              </p>
            </div>
          </div>
          <div className="mx-auto grid max-w-5xl items-start gap-8 py-12 sm:grid-cols-2 md:gap-12 lg:grid-cols-3">
            {features.map((feature, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center gap-4">
                  <div className="bg-primary/10 text-primary p-3 rounded-full">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
