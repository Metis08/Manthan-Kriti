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

interface FileTree {
    [key: string]: FileTree | string;
}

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
            if (fileExtension && textFileExtensions.includes(fileExtension) || item.name.toLowerCase().includes('readme')) {
                 files.push(item.path);
            }
        } else if (item.type === 'dir') {
            // Ignore common directories that don't contain source code
            const ignoredDirs = ['node_modules', '.git', '.vscode', 'dist', 'build', 'out', '.next'];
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
        try {
            return Buffer.from(data.content, 'base64').toString('utf-8');
        } catch (e) {
            console.error(`Failed to decode content for ${filePath}.`);
            return null;
        }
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

// Function to programmatically generate a summary
function generateProgrammaticSummary(files: FileWithContent[]): string {
    if (files.length === 0) {
        return "This repository is either empty or contains no analyzable text files.";
    }

    const technologies = new Set<string>();
    const fileExtensions: { [key: string]: string } = {
        'ts': 'TypeScript',
        'tsx': 'TypeScript (React)',
        'js': 'JavaScript',
        'jsx': 'JavaScript (React)',
        'py': 'Python',
        'java': 'Java',
        'go': 'Go',
        'rs': 'Rust',
        'html': 'HTML',
        'css': 'CSS',
        'scss': 'SCSS',
        'json': 'JSON',
        'md': 'Markdown',
        'yaml': 'YAML',
        'yml': 'YAML',
        'dockerfile': 'Docker',
    };
    
    for (const file of files) {
        if (file.path.toLowerCase().endsWith('package.json')) {
            technologies.add('Node.js');
        }
        const extension = file.path.split('.').pop()?.toLowerCase();
        if (extension && fileExtensions[extension]) {
            technologies.add(fileExtensions[extension]);
        }
    }

    let summary = `This repository contains ${files.length} analyzable files.\n\n`;
    if (technologies.size > 0) {
        summary += "Detected Technologies:\n- " + Array.from(technologies).join('\n- ');
    } else {
        summary += "Could not automatically determine the primary technologies used.";
    }

    return summary;
}

// Function to generate a Mermaid diagram of the file structure
function generateFileStructureDiagram(files: FileWithContent[]): string {
    if (files.length === 0) {
        return '';
    }

    const tree: FileTree = {};
    for (const file of files) {
        const parts = file.path.split('/');
        let currentLevel = tree;
        parts.forEach((part, index) => {
            if (index === parts.length - 1) {
                currentLevel[part] = file.path; // Assign file path as leaf
            } else {
                currentLevel[part] = currentLevel[part] || {};
                currentLevel = currentLevel[part] as FileTree;
            }
        });
    }

    let mermaidString = 'graph TD\n';
    mermaidString += '    A(Repo Root) --> B(src)\n'; // Example, needs to be dynamic

    function buildMermaid(node: FileTree, parentId: string, parentName: string) {
        Object.entries(node).forEach(([name, child]) => {
            const childId = `${parentId}_${name.replace(/[^a-zA-Z0-9]/g, '')}`;
            if (typeof child === 'string') {
                mermaidString += `    ${parentId}("${parentName}") --> ${childId}["${name}"]\n`;
            } else {
                mermaidString += `    ${parentId}("${parentName}") --> ${childId}(("${name}"))\n`;
                buildMermaid(child, childId, name);
            }
        });
    }

    // A simplified build process for the diagram
    const rootId = 'root';
    mermaidString = 'graph TD\n';
    const rootName = 'repo';
    Object.keys(tree).forEach(key => {
        const topLevelId = key.replace(/[^a-zA-Z0-9]/g, '');
        mermaidString += `    ${rootId}("${rootName}") --> ${topLevelId}(("${key}"))\n`;
        if (typeof tree[key] !== 'string') {
            buildMermaid(tree[key] as FileTree, topLevelId, key);
        }
    });

    return mermaidString;
}


const AnalyzeRepositoryInputSchema = z.object({
  repositoryName: z.string().describe('The full name of the repository, e.g., "owner/repo".'),
});
export type AnalyzeRepositoryInput = z.infer<typeof AnalyzeRepositoryInputSchema>;

const FileDocumentationSchema = z.object({
    filePath: z.string(),
});

const AnalyzeRepositoryOutputSchema = z.object({
  repositorySummary: z.string().describe('A summary of the entire repository, its purpose, and technologies used.'),
  files: z.array(FileDocumentationSchema).describe('A list of files found in the repository.'),
  diagram: z.string().describe('A Mermaid.js diagram representing the file structure.'),
});
export type AnalyzeRepositoryOutput = z.infer<typeof AnalyzeRepositoryOutputSchema>;


export async function analyzeRepository(input: AnalyzeRepositoryInput): Promise<AnalyzeRepositoryOutput> {
  return analyzeRepositoryFlow(input);
}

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
                diagram: '',
            };
        }

        const filePaths = filesToAnalyze.map(file => ({
            filePath: file.path,
        }));
        
        // Prioritize README.md for the summary, otherwise generate a programmatic one.
        const readmeFile = filesToAnalyze.find(file => file.path.toLowerCase() === 'readme.md');
        const summary = readmeFile ? readmeFile.content : generateProgrammaticSummary(filesToAnalyze);
        
        const diagram = generateFileStructureDiagram(filesToAnalyze);

        return {
            repositorySummary: summary,
            files: filePaths,
            diagram: diagram,
        };

    } catch (e: any) {
        console.error(`Critical failure in analyzeRepositoryFlow for ${repositoryName}:`, e);
        // Pass a more descriptive error message to the frontend
        return {
            repositorySummary: `Failed to perform analysis. ${e.message}`,
            files: [],
            diagram: '',
        };
    }
  }
);
