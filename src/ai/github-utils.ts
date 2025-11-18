/**
 * @fileOverview Utilities for interacting with the GitHub API.
 */

/**
 * Returns the headers required for making authenticated requests to the GitHub API.
 * It uses the GITHUB_TOKEN from the environment variables if available.
 */
export async function getGitHubHeaders(): Promise<HeadersInit> {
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
