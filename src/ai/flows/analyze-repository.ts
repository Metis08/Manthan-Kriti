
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
import { generateDocumentation } from './generate-documentation';

const GITHUB_API_BASE_URL = 'https://api.github.com';

// Helper function to recursively fetch file paths from a GitHub repository
async function getFilePaths(repoName: string, path: string = ''): Promise<string[]> {
    const url = `${GITHUB_API_BASE_URL}/repos/${repoName}/contents/${path}`;
    const response = await fetch(url, { headers: await getGitHubHeaders() });

    if (!response.ok) {
        console.error(`Failed to fetch contents for ${repoName} at path ${path}. Status: ${response.status} ${response.statusText}`);
        // Throw a specific error to be caught by the calling flow
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}. Please check the repository name and your GITHUB_TOKEN.`);
    }

    const items = await response.json();
    let files: string[] = [];

    for (const item of items) {
        if (item.type === 'file') {
            const fileExtension = item.name.split('.').pop()?.toLowerCase();
            // A more comprehensive list of text-based file extensions
            const textFileExtensions = [
                'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'scss', 'json', 'md', 'py', 'java', 'c', 'cpp', 'h', 'cs', 'go', 'rs', 'sh', 'swift', 'kt', 'kts', 'rb', 'php', 'pl', 'lua', 'groovy', 'xml', 'yml', 'yaml', 'toml', 'env', 'dockerfile', 'sql', 'gitignore', 'readme', 'properties', 'ini', 'bat', 'ps1', 'r', 'dart', 'f', 'for', 'ftn', 'f90', 'f95', 'f03', 'f08'
            ];
            if (fileExtension && textFileExtensions.includes(fileExtension)) {
                 files.push(item.path);
            }
        } else if (item.type === 'dir') {
            // Ignore common directories that don't contain source code
            const ignoredDirs = ['node_modules', '.git', '.vscode', 'dist', 'build', 'out'];
            if (!ignoredDirs.includes(item.name)) {
                files = files.concat(await getFilePaths(repoName, item.path));
            }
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
        return null; // Return null to indicate failure for this file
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

        // Use Promise.all to fetch file contents in parallel for better performance
        await Promise.all(filePaths.map(async (filePath) => {
            const content = await getFileContent(repoName, filePath);
            if (content) {
                fileContents.push({ path: filePath, content });
            }
        }));
        
        if (fileContents.length === 0) {
            console.warn(`No analyzable files found for repository: ${repoName}`);
        }

        return fileContents;
    } catch (error) {
        console.error(`Error fetching repository files for ${repoName}:`, error);
        // Re-throw the error so it can be caught by the main flow
        throw new Error(`Failed to fetch repository files. ${error instanceof Error ? error.message : 'An unknown error occurred.'}`);
    }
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
  repositorySummary: z.string().describe('A detailed summary of the entire repository, its purpose, and technologies used.'),
  files: z.array(FileDocumentationSchema).describe('A list of files and their generated documentation.'),
});
export type AnalyzeRepositoryOutput = z.infer<typeof AnalyzeRepositoryOutputSchema>;


export async function analyzeRepository(input: AnalyzeRepositoryInput): Promise<AnalyzeRepositoryOutput> {
  return analyzeRepositoryFlow(input);
}

const analyzeRepositoryPrompt = ai.definePrompt({
    name: 'analyzeRepositoryPrompt',
    input: { schema: z.object({ repositoryName: z.string(), files: z.array(z.object({ path: z.string(), content: z.string() })) }) },
    output: { schema: z.object({ repositorySummary: z.string() }) },
    prompt: `You are an expert software architect tasked with analyzing a GitHub repository.
    
    Repository Name: {{{repositoryName}}}

    You have been provided with the content of all analyzable text files from the repository. Your task is to perform a comprehensive analysis and provide a detailed summary.

    Please write a detailed, high-level summary of the entire project. Your summary should explain:
    1.  **Core Purpose**: What is the primary goal of this project? What problem does it solve?
    2.  **Key Technologies**: What are the main frameworks, languages, and libraries used?
    3.  **Architecture Overview**: How do the different parts of the application (e.g., frontend, backend, database, AI flows) work together? Describe the overall structure.
    4.  **Execution Flow**: Briefly explain what happens when a user interacts with the application.

    Your response must be a structured JSON object with a single field: "repositorySummary".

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
                files: [],
            };
        }

        // Generate documentation for all files in parallel
        const fileDocumentations = await Promise.all(filesToAnalyze.map(async (file) => {
            const doc = await generateDocumentation({ code: file.content, filePath: file.path });
            return {
                filePath: file.path,
                documentation: doc.documentation,
            };
        }));

        const { output: summaryOutput } = await analyzeRepositoryPrompt({
            repositoryName,
            files: filesToAnalyze
        });

        if (!summaryOutput) {
            throw new Error("The AI model did not return a valid analysis summary.");
        }

        return {
            repositorySummary: summaryOutput.repositorySummary,
            files: fileDocumentations,
        };

    } catch (e: any) {
        console.error(`Critical failure in analyzeRepositoryFlow for ${repositoryName}:`, e);
        // Pass a more descriptive error message to the frontend
        return {
            repositorySummary: `Failed to perform analysis. ${e.message}`,
            files: [],
        };
    }
  }
);
