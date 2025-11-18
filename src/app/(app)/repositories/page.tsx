
'use client';

import { PageHeader } from "@/components/page-header";
import { AddRepositoryModal } from "@/components/repositories/add-repository-modal";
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
import { repositories as initialRepositories } from "@/lib/data";
import type { Repository } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";
import { MoreHorizontal, PlusCircle, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function RepositoriesPage() {
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddRepository = (username: string) => {
    // For now, we'll just add the mock data.
    // In a real app, you would fetch the user's repositories from the GitHub API.
    console.log(`Fetching repositories for ${username}`);
    setRepositories(initialRepositories);
  };

  return (
    <div className="container mx-auto py-4">
       <AddRepositoryModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onAddRepository={handleAddRepository}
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
              {repositories.length > 0 ? (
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
                          <DropdownMenuItem>Analyze</DropdownMenuItem>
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
