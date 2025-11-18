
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
      const response = await fetch(`https://api.github.com/users/${username}/repos`);
      if (!response.ok) {
        // Log the error on the server but return an empty array to the client
        console.error(`GitHub API responded with status ${response.status} for username: ${username}`);
        return [];
      }
      const data = await response.json();

      if (!Array.isArray(data)) {
        // The user might not exist or have other issues.
        console.error(`GitHub API did not return an array for username: ${username}`);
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
      console.error("Error fetching from GitHub API:", error);
      // In case of a network error or other exception, return an empty array.
      return [];
    }
  }
);
