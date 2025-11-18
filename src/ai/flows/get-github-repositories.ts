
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
    try {
      const response = await fetch(`https://api.github.com/users/${username}/repos`, {
        headers: await getGitHubHeaders(),
      });
      
      if (!response.ok) {
        // Throw an error that can be caught by the frontend.
        throw new Error(`GitHub API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        console.error(`GitHub API did not return an array for username: ${username}. Response:`, data);
        // Treat this as an error condition as well.
        throw new Error('Unexpected response format from GitHub API.');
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
    } catch (error: any) {
      console.error("Critical error in getGithubRepositoriesFlow:", error);
      // Re-throw the error so the calling client can handle it.
      throw error;
    }
  }
);

    