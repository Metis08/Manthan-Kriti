import { formatDistanceToNow } from 'date-fns';
import type { Repository, CodeFile, Documentation, QuestionAnswer, UIProject } from './types';

export const repositories: Repository[] = [
  {
    id: '1',
    name: 'code-insights-dark/frontend',
    description: 'Next.js frontend for the Code Insights Dark application.',
    language: 'TypeScript',
    stars: 128,
    lastCommit: formatDistanceToNow(new Date('2024-07-29T10:00:00Z'), { addSuffix: true }),
  },
  {
    id: '2',
    name: 'code-insights-dark/backend',
    description: 'Firebase and Genkit backend for Code Insights.',
    language: 'TypeScript',
    stars: 95,
    lastCommit: formatDistanceToNow(new Date('2024-07-29T11:30:00Z'), { addSuffix: true }),
  },
  {
    id: '3',
    name: 'shadcn/ui',
    description: 'Beautifully designed components built with Radix UI and Tailwind CSS.',
    language: 'TypeScript',
    stars: 45300,
    lastCommit: formatDistanceToNow(new Date('2024-07-28T15:00:00Z'), { addSuffix: true }),
  },
  {
    id: '4',
    name: 'genkit-ai/genkit',
    description: 'A framework for building production-ready AI-powered apps.',
    language: 'TypeScript',
    stars: 780,
    lastCommit: formatDistanceToNow(new Date('2024-07-27T09:00:00Z'), { addSuffix: true }),
  },
];

export const codeFiles: CodeFile[] = [
  { id: '1', path: 'src/app/(app)/layout.tsx', description: 'Main application layout with sidebar and header.' },
  { id: '2', path: 'src/components/layout/sidebar-nav.tsx', description: 'Sidebar navigation component.' },
  { id: '3', path: 'src/lib/data.ts', description: 'Mock data for the application UI.' },
  { id: '4', path: 'src/app/globals.css', description: 'Global CSS styles and theme variables.' },
  { id: '5', path: 'tailwind.config.ts', description: 'Tailwind CSS configuration file.' },
];

export const documentations: Documentation[] = [
    {
        id: '1',
        filePath: 'src/app/(app)/layout.tsx',
        content: `This file defines the main layout for the authenticated part of the application. It uses a \`SidebarProvider\` to manage the state of a collapsible sidebar. The layout is composed of a \`Sidebar\` and a \`SidebarInset\`. The sidebar contains the main navigation (\`SidebarNav\`), while the inset holds the \`Header\` and the main content area for each page. It ensures a consistent structure across all app pages.`,
    },
    {
        id: '2',
        filePath: 'src/ai/flows/summarize-code-files.ts',
        content: `The \`summarizeCodeFile\` flow is a Genkit AI flow designed to take a string of code and its programming language as input. It leverages a generative model to produce a concise summary of the code's purpose and functionality. This is used to generate descriptions for files listed in the 'Code Files' table. The prompt is specifically engineered for high-quality code summaries.`,
    },
    {
        id: '3',
        filePath: 'src/components/ui/button.tsx',
        content: `This is the standard Button component from shadcn/ui. It's built using \`class-variance-authority\` (CVA) to provide multiple variants (default, destructive, outline, secondary, ghost, link) and sizes (default, sm, lg, icon). It's a highly reusable and accessible component that forms the basis for most interactive elements in the application.`,
    }
];

export const qAndA: QuestionAnswer[] = [
    {
        id: '1',
        question: 'How do I change the primary color of the theme?',
        answer: "To change the primary color, you need to edit the `--primary` CSS variable in `src/app/globals.css`. The color is defined using HSL values. For example, to change it to blue, you could use `217.2 91.2% 59.8%`. You should also update `--primary-foreground` for text contrast and `--ring` for focus rings."
    },
    {
        id: '2',
        question: 'Where is the navigation menu defined?',
        answer: "The main navigation menu is defined in the `SidebarNav` component, located at `src/components/layout/sidebar-nav.tsx`. It contains an array of link objects, each with a path, label, and icon. The component maps over this array to render the menu items."
    }
];

export const uiProjects: UIProject[] = [
    { id: '1', name: 'User Profile Page', description: 'Design and implement the user profile and settings page.', status: 'In Progress', lastUpdated: formatDistanceToNow(new Date('2024-07-29T14:00:00Z'), { addSuffix: true }) },
    { id: '2', name: 'Dashboard Analytics View', description: 'Create a new dashboard view with charts for repository analytics.', status: 'Pending', lastUpdated: formatDistanceToNow(new Date('2024-07-28T18:00:00Z'), { addSuffix: true }) },
    { id: '3', name: 'Onboarding Flow', description: 'Implement a multi-step user onboarding experience.', status: 'Completed', lastUpdated: formatDistanceToNow(new Date('2024-07-25T12:00:00Z'), { addSuffix: true }) },
];
