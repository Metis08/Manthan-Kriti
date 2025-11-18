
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
import {
  generateDocumentation,
  GenerateDocumentationInput,
} from './generate-documentation';

const GITHUB_API_BASE_URL = 'https://api.github.com';

function getGitHubHeaders() {
    const headers: HeadersInit = {
        'Accept': 'application/vnd.github.v3+json',
        'X-GitHub-Api-Version': '2022-11-28',
    };
    // This is a server-side flow, so we can safely use environment variables.
    if (process.env.GITHUB_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    return headers;
}


// Helper function to recursively fetch file paths from a GitHub repository
async function getFilePaths(repoName: string, path: string = ''): Promise<string[]> {
    const url = `${GITHUB_API_BASE_URL}/repos/${repoName}/contents/${path}`;
    const response = await fetch(url, { headers: getGitHubHeaders() });

    if (!response.ok) {
        console.error(`Failed to fetch contents for ${repoName} at path ${path}. Status: ${response.status} ${response.statusText}`);
        // Return empty array if a directory or the repo itself is not found or rate-limited
        if (response.status === 404 || response.status === 403) {
            return [];
        }
        throw new Error(`GitHub API error: ${response.statusText}`);
    }

    const items = await response.json();
    let files: string[] = [];

    for (const item of items) {
        if (item.type === 'file') {
            // We only want to analyze code files, not images or other assets.
            const fileExtension = item.name.split('.').pop()?.toLowerCase();
            const textFileExtensions = [
                'js', 'jsx', 'ts', 'tsx', 'html', 'css', 'scss', 'json', 'md', 'py', 'java', 'c', 'cpp', 'h', 'cs', 'go', 'rs', 'sh', 'swift', 'kt', 'kts', 'rb', 'php', 'pl', 'lua', 'groovy', 'xml', 'yml', 'yaml', 'toml', 'env', 'dockerfile', 'sql'
            ];
            if (fileExtension && textFileExtensions.includes(fileExtension)) {
                 files.push(item.path);
            }
        } else if (item.type === 'dir') {
            // Recursively fetch files from subdirectories
            files = files.concat(await getFilePaths(repoName, item.path));
        }
    }
    return files;
}


// Fetches the content of a single file from GitHub
async function getFileContent(repoName: string, filePath: string): Promise<string | null> {
    const url = `${GITHUB_API_BASE_URL}/repos/${repoName}/contents/${filePath}`;
    const response = await fetch(url, { headers: getGitHubHeaders() });

    if (!response.ok) {
        console.error(`Failed to fetch content for ${filePath}. Status: ${response.status} ${response.statusText}`);
        return null;
    }
    const data = await response.json();
    
    // Content is Base64 encoded
    if (data.content) {
        return Buffer.from(data.content, 'base64').toString('utf-8');
    }
    return null;
}

// Main function to get repository files and their content
async function getRepositoryFiles(repoName: string): Promise<GenerateDocumentationInput[]> {
    console.log(`Fetching files for repository: ${repoName}`);
    try {
        const filePaths = await getFilePaths(repoName);
        const fileContents: GenerateDocumentationInput[] = [];

        // Fetch content for each file
        for (const filePath of filePaths) {
            const content = await getFileContent(repoName, filePath);
            if (content) {
                fileContents.push({ code: content, filePath });
            }
        }
        
        // If no files are found (e.g., private repo or no text files), return an empty array.
        if (fileContents.length === 0) {
            console.warn(`No analyzable files found for repository: ${repoName}`);
        }

        return fileContents;
    } catch (error) {
        console.error(`Error fetching repository files for ${repoName}:`, error);
        // In case of a critical error (like API rate limits), return empty to avoid crashing.
        return [];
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
  repositorySummary: z.string().describe('A high-level summary of the entire repository.'),
  architectureDiagram: z.string().describe('A Mermaid syntax graph diagram visualizing the repository structure.'),
  files: z.array(FileDocumentationSchema).describe('Documentation for each file in the repository.'),
});
export type AnalyzeRepositoryOutput = z.infer<typeof AnalyzeRepositoryOutputSchema>;

export async function analyzeRepository(input: AnalyzeRepositoryInput): Promise<AnalyzeRepositoryOutput> {
  return analyzeRepositoryFlow(input);
}

const summarizeRepositoryPrompt = ai.definePrompt({
    name: 'summarizeRepositoryPrompt',
    input: { schema: z.object({ repositoryName: z.string(), fileSummaries: z.string() }) },
    output: { schema: z.object({ summary: z.string(), mermaidDiagram: z.string() }) },
    prompt: `You are an expert software architect. Based on the following documentation for individual files from the repository "{{{repositoryName}}}", generate two things:
    
    1. A high-level summary of the entire project. Explain the project's purpose, the technologies used, and how the different parts might work together.
    2. A Mermaid syntax flowchart (graph TD) visualizing the high-level architecture and flow of the project. The diagram should show how key components or files interact.

    File Documentations:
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

    // If no files were found, return a user-friendly message.
    if (filesToAnalyze.length === 0) {
        return {
            repositorySummary: "Could not analyze the repository. It might be private, empty, or contain no analyzable text files. Please check the repository name and permissions. You may also need to set a GITHUB_TOKEN in your .env file.",
            architectureDiagram: 'graph TD\n  A[Analysis Failed] --> B(Check repository name and permissions)',
            files: [],
        };
    }

    // 2. Generate documentation for each file sequentially to avoid rate limiting.
    const fileDocumentations = [];
    for (const file of filesToAnalyze) {
        try {
            const doc = await generateDocumentation({ code: file.code, filePath: file.filePath });
            fileDocumentations.push(doc);
            // Add a small delay between requests to avoid hitting rate limits or overloading the model.
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (e) {
            console.error(`Failed to generate documentation for ${file.filePath}`, e);
            // Continue to the next file if one fails.
        }
    }

    // 3. Combine summaries and generate a repository-level summary and diagram.
    const combinedDocs = fileDocumentations.map((doc, index) => 
        `File: ${filesToAnalyze[index].filePath}\nDocumentation: ${doc.documentation}`
    ).join('\n\n');

    if (fileDocumentations.length === 0) {
        return {
            repositorySummary: "Analysis could not be completed for any files. The repository may be empty or the AI model may be overloaded.",
            architectureDiagram: 'graph TD\n  A[Analysis Failed] --> B(AI Model may be overloaded)',
            files: [],
        };
    }

    const { output: summaryOutput } = await summarizeRepositoryPrompt({ 
        repositoryName, 
        fileSummaries: combinedDocs 
    });

    return {
      repositorySummary: summaryOutput?.summary ?? 'Could not summarize the repository.',
      architectureDiagram: summaryOutput?.mermaidDiagram ?? 'graph TD\n  A[Could not generate diagram]',
      files: fileDocumentations.map((doc, index) => ({
        filePath: filesToAnalyze[index].filePath,
        documentation: doc.documentation,
      })),
    };
  }
);
