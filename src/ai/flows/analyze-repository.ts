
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
            return [];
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
        return [];
    }
}


const AnalyzeRepositoryInputSchema = z.object({
  repositoryName: z.string().describe('The full name of the repository, e.g., "owner/repo".'),
});
export type AnalyzeRepositoryInput = z.infer<typeof AnalyzeRepositoryInputSchema>;

const FileDocumentationSchema = z.object({
    filePath: z.string().describe("The full path of the file."),
    documentation: z.string().describe("The detailed, AI-generated documentation for this specific file."),
});

const AnalyzeRepositoryOutputSchema = z.object({
  repositorySummary: z.string().describe('A high-level summary of the entire repository, its purpose, and technologies used.'),
  architectureDiagram: z.string().describe('A Mermaid syntax graph diagram (graph TD) visualizing the repository structure and file interactions.'),
  files: z.array(FileDocumentationSchema).describe('An array of documentation objects for each file in the repository.'),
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

    You have been provided with the content of all analyzable files from the repository. Your task is to perform a comprehensive analysis and return a structured JSON object with the following three fields: "repositorySummary", "architectureDiagram", and "files".

    1.  **repositorySummary**: Write a high-level summary of the entire project. Explain its purpose, the technologies used, and how the different parts work together.
    2.  **architectureDiagram**: Create a Mermaid syntax flowchart (using "graph TD") that visualizes the high-level architecture and interactions between key files or components.
    3.  **files**: For each file provided, generate clear and concise documentation. This should be an array of objects, where each object has two keys: "filePath" and "documentation".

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
    // 1. Fetch all the files and their content from the repository.
    const filesToAnalyze = await getRepositoryFiles(repositoryName);

    // If no files were found, return a user-friendly error.
    if (filesToAnalyze.length === 0) {
        return {
            repositorySummary: "Could not analyze the repository. It might be private, empty, or contain no analyzable text files. Please check the repository name and permissions. You may also need to set a GITHUB_TOKEN in your .env file.",
            architectureDiagram: 'graph TD\n  A[Analysis Failed] --> B(Check repository name and permissions)',
            files: [],
        };
    }

    try {
        // 2. Send all file content to the AI in a single, comprehensive prompt.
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
        // Return a structured error response that the frontend can render.
        return {
            repositorySummary: `The AI analysis failed. This can happen if the repository is too large or the model is temporarily unavailable. Please try again later. Error: ${e.message}`,
            architectureDiagram: 'graph TD\n  A[Analysis Failed] --> B(AI model may have failed or the repository is too large)',
            files: [],
        };
    }
  }
);
