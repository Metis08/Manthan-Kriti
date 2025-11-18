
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
import { useEffect, useState, useCallback } from "react";
import { getGithubRepositories } from "@/ai/flows/get-github-repositories";
import { useSearchParams, useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const REPO_SESSION_KEY = 'github_repositories';

export default function RepositoriesPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();

  const handleAddRepositoryByUrl = (url: string) => {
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

  const fetchRepositories = useCallback(async (username: string) => {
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
      // Remove username from URL to prevent re-fetching on refresh
      router.replace('/repositories');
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
  }, [toast, router]);

  useEffect(() => {
    const username = searchParams.get('username');

    if (username) {
        fetchRepositories(username);
    } else {
        const storedRepos = sessionStorage.getItem(REPO_SESSION_KEY);
        if (storedRepos) {
          try {
            setRepositories(JSON.parse(storedRepos));
          } catch {
            setRepositories([]);
          }
        }
        setIsLoading(false);
    }
  }, [searchParams, fetchRepositories]);

  const renderLoadingState = () => (
    Array.from({ length: 3 }).map((_, i) => (
      <TableRow key={i}>
        <TableCell colSpan={5}>
          <div className="flex items-center space-x-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[250px]" />
              <Skeleton className="h-4 w-[200px]" />
            </div>
          </div>
        </TableCell>
      </TableRow>
    ))
  );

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
                renderLoadingState()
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
