
'use client';

import { PageHeader } from "@/components/page-header";
import { AddSourceModal } from "@/components/repositories/add-source-modal";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import type { Repository } from "@/lib/types";
import { MoreHorizontal, PlusCircle, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getGithubRepositories } from "@/ai/flows/get-github-repositories";
import { useSearchParams } from "next/navigation";
import { formatDistanceToNow } from "date-fns";

const REPO_SESSION_KEY = 'github_repositories';

export default function RepositoriesPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // Start as true to show loading on initial render
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const handleAddRepositoryByUrl = (url: string) => {
    // This is a placeholder for the "add by URL" functionality.
    console.log("Adding repository by URL:", url);

    const urlParts = url.replace('https://github.com/', '').split('/');
    const name = urlParts.slice(0, 2).join('/');
    const newRepo: Repository = {
        id: new Date().getTime().toString(),
        name: name || "new-repository/from-url",
        description: "A repository added via URL.",
        language: "Unknown",
        stars: 0,
        lastCommit: formatDistanceToNow(new Date(), { addSuffix: true }),
    };

    setRepositories(prev => {
        const updatedRepos = [newRepo, ...prev];
        sessionStorage.setItem(REPO_SESSION_KEY, JSON.stringify(updatedRepos));
        return updatedRepos;
    });

    toast({
      title: "Repository Added",
      description: `${newRepo.name} has been added to your list.`,
    });
    setIsModalOpen(false);
  }

  useEffect(() => {
    const username = searchParams.get('username');

    const fetchRepositories = async (username: string) => {
      setIsLoading(true);
      setRepositories([]); // Clear previous repositories to show loading state correctly
      try {
        const fetchedRepositories = await getGithubRepositories({ username });
        setRepositories(fetchedRepositories);
        sessionStorage.setItem(REPO_SESSION_KEY, JSON.stringify(fetchedRepositories));
        if (fetchedRepositories.length === 0) {
          toast({
              title: "No repositories found",
              description: `No public repositories were found for the username '${username}'.`,
              variant: "destructive",
          });
        }
      } catch (error) {
        console.error("Failed to fetch repositories:", error);
        toast({
          variant: "destructive",
          title: "Error fetching repositories",
          description: "Could not fetch repositories for the given username. Please check the username and try again.",
        });
      } finally {
        setIsLoading(false);
      }
    };

    if (username) {
        // If there's a username in the URL, always fetch to get the latest.
        fetchRepositories(username);
    } else {
        // On initial load without a username, try to get repositories from session storage
        const storedRepos = sessionStorage.getItem(REPO_SESSION_KEY);
        if (storedRepos) {
          try {
            setRepositories(JSON.parse(storedRepos));
          } catch {
            setRepositories([]);
          }
        }
        setIsLoading(false); // Stop loading if we're just loading from session
    }
  }, [searchParams, toast]);

  return (
    <div className="container mx-auto py-4">
       <AddSourceModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onAddRepository={handleAddRepositoryByUrl}
      />
      <PageHeader title="Repositories">
        <Button onClick={() => setIsModalOpen(true)}>
          <PlusCircle />
          Add Repository
        </Button>
      </PageHeader>
      <Card>
        <CardHeader>
          <CardTitle>Managed Repositories</CardTitle>
          <CardDescription>
            A list of your repositories being analyzed by Code Insights.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Repository</TableHead>
                <TableHead className="hidden md:table-cell">Language</TableHead>
                <TableHead className="hidden sm:table-cell">Stars</TableHead>
                <TableHead className="hidden lg:table-cell">Last Commit</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-24 text-center">
                    Fetching repositories...
                  </TableCell>
                </TableRow>
              ) : repositories.length > 0 ? (
                repositories.map((repo) => (
                  <TableRow key={repo.id}>
                    <TableCell>
                      <div className="font-medium text-foreground">{repo.name}</div>
                      <div className="text-sm text-muted-foreground line-clamp-2 md:hidden">
                        {repo.description}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{repo.language}</TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <div className="flex items-center gap-1">
                          <Star className="text-yellow-400 fill-yellow-400" />
                          {repo.stars}
                      </div>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">{repo.lastCommit}</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" />
                            <span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/analysis/${encodeURIComponent(repo.name)}`}>Analyze</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                              <Link href="/code-files">View Files</Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem>Settings</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">
                        No repositories connected. Add one to get started.
                    </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
