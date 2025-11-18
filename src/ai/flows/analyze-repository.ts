
'use server';
/**
 * @fileOverview Flow for analyzing a GitHub repository.
 * This flow orchestrates fetching repository files and generating documentation for each.
 *
 * - analyzeRepository - A function that kicks off the analysis process.
 * - AnalyzeRepositoryInput - The input type for the analyzeRepositoryInput function.
 * - AnalyzeRepositoryOutput - The return type for the analyzeRepository function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getGitHubHeaders } from '@/ai/github-utils';

const GITHUB_API_BASE_URL = 'https://api.github.com';

// Helper function to recursively fetch file paths from a GitHub repository
async function getFilePaths(repoName: string, path: string = ''): Promise<string[]> {
    const url = `${GITHUB_API_BASE_URL}/repos/${repoName}/contents/${path}`;
    const response = await fetch(url, { headers: await getGitHubHeaders() });

    if (!response.ok) {
        console.error(`Failed to fetch contents for ${repoName} at path ${path}. Status: ${response.status} ${response.statusText}`);
        if (response.status === 404 || response.status === 403) {
            throw new Error(`GitHub API error: ${response.status} ${response.statusText}. Please check the repository name and your GITHUB_TOKEN.`);
        }
        throw new Error(`GitHub API error: ${response.statusText}`);
    }

    const items = await response.json();
    let files: string[] = [];

    for (const item of items) {
        if (item.type === 'file') {
            const fileExtension = item.name.split('.').pop()?.toLowerCase();
            const textFileExtensions = [
                'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'scss', 'json', 'md', 'py', 'java', 'c', 'cpp', 'h', 'cs', 'go', 'rs', 'sh', 'swift', 'kt', 'kts', 'rb', 'php', 'pl', 'lua', 'groovy', 'xml', 'yml', 'yaml', 'toml', 'env', 'dockerfile', 'sql', 'gitignore', 'readme'
            ];
            if (fileExtension && textFileExtensions.includes(fileExtension)) {
                 files.push(item.path);
            }
        } else if (item.type === 'dir') {
            files = files.concat(await getFilePaths(repoName, item.path));
        }
    }
    return files;
}

// Fetches the content of a single file from GitHub
async function getFileContent(repoName: string, filePath: string): Promise<string | null> {
    const url = `${GITHUB_API_BASE_URL}/repos/${repoName}/contents/${filePath}`;
    const response = await fetch(url, { headers: await getGitHubHeaders() });

    if (!response.ok) {
        console.error(`Failed to fetch content for ${filePath}. Status: ${response.status} ${response.statusText}`);
        return null;
    }
    const data = await response.json();
    
    if (data.content) {
        return Buffer.from(data.content, 'base64').toString('utf-8');
    }
    return null;
}

// Type for a file with its path and content
interface FileWithContent {
    path: string;
    content: string;
}

// Main function to get repository files and their content
async function getRepositoryFiles(repoName: string): Promise<FileWithContent[]> {
    console.log(`Fetching files for repository: ${repoName}`);
    try {
        const filePaths = await getFilePaths(repoName);
        const fileContents: FileWithContent[] = [];

        for (const filePath of filePaths) {
            const content = await getFileContent(repoName, filePath);
            if (content) {
                fileContents.push({ path: filePath, content });
            }
        }
        
        if (fileContents.length === 0) {
            console.warn(`No analyzable files found for repository: ${repoName}`);
        }

        return fileContents;
    } catch (error) {
        console.error(`Error fetching repository files for ${repoName}:`, error);
        throw new Error(`Failed to fetch repository files. ${error instanceof Error ? error.message : 'An unknown error occurred.'}`);
    }
}


const AnalyzeRepositoryInputSchema = z.object({
  repositoryName: z.string().describe('The full name of the repository, e.g., "owner/repo".'),
});
export type AnalyzeRepositoryInput = z.infer<typeof AnalyzeRepositoryInputSchema>;

const AnalyzeRepositoryOutputSchema = z.object({
  repositorySummary: z.string().describe('A high-level summary of the entire repository, its purpose, and technologies used.'),
});
export type AnalyzeRepositoryOutput = z.infer<typeof AnalyzeRepositoryOutputSchema>;

export async function analyzeRepository(input: AnalyzeRepositoryInput): Promise<AnalyzeRepositoryOutput> {
  return analyzeRepositoryFlow(input);
}

const analyzeRepositoryPrompt = ai.definePrompt({
    name: 'analyzeRepositoryPrompt',
    input: { schema: z.object({ repositoryName: z.string(), files: z.array(z.object({ path: z.string(), content: z.string() })) }) },
    output: { schema: AnalyzeRepositoryOutputSchema },
    prompt: `You are an expert software architect tasked with analyzing a GitHub repository.
    
    Repository Name: {{{repositoryName}}}

    You have been provided with the content of all analyzable files from the repository. Your task is to perform a comprehensive analysis and return a structured JSON object with a single "repositorySummary" field.

    Write a high-level summary of the entire project. Explain its purpose, the technologies used, and how the different parts work together.

    Here is the list of files and their content:
    {{#each files}}
    ---
    File Path: {{{this.path}}}
    Content:
    \`\`\`
    {{{this.content}}}
    \`\`\`
    ---
    {{/each}}
    `,
});

const analyzeRepositoryFlow = ai.defineFlow(
  {
    name: 'analyzeRepositoryFlow',
    inputSchema: AnalyzeRepositoryInputSchema,
    outputSchema: AnalyzeRepositoryOutputSchema,
  },
  async ({ repositoryName }) => {
    try {
        const filesToAnalyze = await getRepositoryFiles(repositoryName);

        if (filesToAnalyze.length === 0) {
            return {
                repositorySummary: "Could not analyze the repository. It might be private, empty, or contain no analyzable text files. Please check the repository name and permissions. You may also need to set a GITHUB_TOKEN in your .env file.",
            };
        }

        const { output } = await analyzeRepositoryPrompt({
            repositoryName,
            files: filesToAnalyze
        });

        if (!output) {
            throw new Error("The AI model did not return a valid analysis.");
        }

        return output;

    } catch (e: any) {
        console.error(`Critical failure in analyzeRepositoryFlow for ${repositoryName}:`, e);
        return {
            repositorySummary: `Failed to perform analysis. ${e.message}`,
        };
    }
  }
);
