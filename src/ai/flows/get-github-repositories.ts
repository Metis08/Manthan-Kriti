
'use server';
/**
 * @fileOverview A flow for fetching a user's public repositories from GitHub.
 *
 * - getGithubRepositories - A function that fetches repositories for a given username.
 * - GetGithubRepositoriesInput - The input type for the getGithubRepositories function.
 * - GetGithubRepositoriesOutput - The return type for the getGithubRepositories function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { formatDistanceToNow } from 'date-fns';
import { getGitHubHeaders } from '@/ai/github-utils';

const GetGithubRepositoriesInputSchema = z.object({
  username: z.string().describe("The GitHub username to fetch repositories for."),
});
export type GetGithubRepositoriesInput = z.infer<typeof GetGithubRepositoriesInputSchema>;

const RepositorySchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    language: z.string(),
    stars: z.number(),
    lastCommit: z.string(),
});

const GetGithubRepositoriesOutputSchema = z.array(RepositorySchema);
export type GetGithubRepositoriesOutput = z.infer<typeof GetGithubRepositoriesOutputSchema>;

export async function getGithubRepositories(input: GetGithubRepositoriesInput): Promise<GetGithubRepositoriesOutput> {
  return getGithubRepositoriesFlow(input);
}

const getGithubRepositoriesFlow = ai.defineFlow(
  {
    name: 'getGithubRepositoriesFlow',
    inputSchema: GetGithubRepositoriesInputSchema,
    outputSchema: GetGithubRepositoriesOutputSchema,
  },
  async ({ username }) => {
    // This try...catch block is critical to prevent the flow from crashing.
    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos`, {
        headers: getGitHubHeaders(),
      });
      
      // Explicitly check for non-successful HTTP responses.
      // This handles API errors like 404 Not Found for a non-existent user or 403 for rate limiting.
      if (!response.ok) {
        console.error(`GitHub API responded with status ${response.status} for username: ${username}. Body: ${await response.text()}`);
        return []; // Return an empty array on API errors.
      }

      const data = await response.json();

      // Ensure the response is an array before processing.
      if (!Array.isArray(data)) {
        console.error(`GitHub API did not return an array for username: ${username}. Response:`, data);
        return [];
      }
      
      const repositories = data.map((repo: any) => ({
        id: repo.id.toString(),
        name: repo.full_name,
        description: repo.description || 'No description available.',
        language: repo.language || 'N/A',
        stars: repo.stargazers_count,
        lastCommit: formatDistanceToNow(new Date(repo.pushed_at), { addSuffix: true }),
      }));

      return repositories;
    } catch (error) {
      // This will catch network errors (e.g., DNS issues, no internet) or JSON parsing errors.
      console.error("Critical error in getGithubRepositoriesFlow:", error);
      return []; // Always return an empty array on any exception to prevent a server crash.
    }
  }
);
