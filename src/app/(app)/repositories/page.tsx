import { PageHeader } from "@/components/page-header";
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
import { repositories } from "@/lib/data";
import { GitFork, MoreHorizontal, PlusCircle, Star } from "lucide-react";
import Link from "next/link";

export default function RepositoriesPage() {
  return (
    <div className="container mx-auto py-4">
      <PageHeader title="Repositories">
        <Button>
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
              {repositories.map((repo) => (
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
