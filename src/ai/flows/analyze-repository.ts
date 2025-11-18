
'use server';
/**
 * @fileOverview Flow for analyzing a GitHub repository.
 * This flow orchestrates fetching repository files, generating documentation for each,
 * and creating a summary for the entire repository.
 *
 * - analyzeRepository - A function that kicks off the analysis process.
 * - AnalyzeRepositoryInput - The input type for the analyzeRepository function.
 * - AnalyzeRepositoryOutput - The return type for the analyzeRepository function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import {
  generateDocumentation,
  GenerateDocumentationInput,
  GenerateDocumentationOutput,
} from './generate-documentation';
import { summarizeCodeFile, SummarizeCodeFileInput, SummarizeCodeFileOutput } from './summarize-code-files';

// Mock function to simulate fetching files from a GitHub repository
async function getRepositoryFiles(repoName: string): Promise<GenerateDocumentationInput[]> {
    console.log(`Fetching files for repository: ${repoName}`);
    // In a real application, you would use the GitHub API to fetch file contents.
    // For this example, we'll use a small, representative set of mock file data.
    const mockFiles = [
        { filePath: 'src/app/page.tsx', code: 'export default function Home() { return <h1>Welcome</h1> }', language: 'TypeScript' },
        { filePath: 'src/components/ui/button.tsx', code: 'export function Button() { return <button>Click me</button> }', language: 'TypeScript' },
        { filePath: 'package.json', code: '{ "name": "my-app", "version": "1.0.0" }', language: 'JSON' },
    ];
    
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return mockFiles;
}


const AnalyzeRepositoryInputSchema = z.object({
  repositoryName: z.string().describe('The full name of the repository, e.g., "owner/repo".'),
});
export type AnalyzeRepositoryInput = z.infer<typeof AnalyzeRepositoryInputSchema>;

const FileDocumentationSchema = z.object({
    filePath: z.string(),
    documentation: z.string(),
});

const AnalyzeRepositoryOutputSchema = z.object({
  repositorySummary: z.string().describe('A high-level summary of the entire repository.'),
  files: z.array(FileDocumentationSchema).describe('Documentation for each file in the repository.'),
});
export type AnalyzeRepositoryOutput = z.infer<typeof AnalyzeRepositoryOutputSchema>;

export async function analyzeRepository(input: AnalyzeRepositoryInput): Promise<AnalyzeRepositoryOutput> {
  return analyzeRepositoryFlow(input);
}


const summarizeRepositoryPrompt = ai.definePrompt({
    name: 'summarizeRepositoryPrompt',
    input: { schema: z.object({ repositoryName: z.string(), fileSummaries: z.string() }) },
    output: { schema: z.object({ summary: z.string() }) },
    prompt: `You are an expert software architect. Based on the following summaries of individual files from the repository "{{{repositoryName}}}", generate a high-level summary of the entire project.
    
    Explain the project's purpose, the technologies used, and how the different parts might work together.

    File Summaries:
    {{{fileSummaries}}}
    `,
});

const analyzeRepositoryFlow = ai.defineFlow(
  {
    name: 'analyzeRepositoryFlow',
    inputSchema: AnalyzeRepositoryInputSchema,
    outputSchema: AnalyzeRepositoryOutputSchema,
  },
  async ({ repositoryName }) => {
    // 1. Fetch all the files from the repository.
    const filesToAnalyze = await getRepositoryFiles(repositoryName);

    // 2. Generate documentation for each file in parallel.
    const documentationPromises = filesToAnalyze.map(file =>
      generateDocumentation({ code: file.code, filePath: file.filePath })
    );
    const fileDocumentations = await Promise.all(documentationPromises);

     // 3. Generate a short summary for each file to be used for the main summary
    const summaryPromises = filesToAnalyze.map(file => 
        summarizeCodeFile({ code: file.code, language: file.language })
    );
    const fileSummaries = await Promise.all(summaryPromises);

    // 4. Combine summaries and generate a repository-level summary.
    const combinedSummaries = fileSummaries.map((summary, index) => 
        `File: ${filesToAnalyze[index].filePath}\nSummary: ${summary.summary}`
    ).join('\n\n');

    const { output: summaryOutput } = await summarizeRepositoryPrompt({ 
        repositoryName, 
        fileSummaries: combinedSummaries 
    });

    return {
      repositorySummary: summaryOutput?.summary || 'Could not summarize the repository.',
      files: fileDocumentations.map((doc, index) => ({
        filePath: filesToAnalyze[index].filePath,
        documentation: doc.documentation,
      })),
    };
  }
);
