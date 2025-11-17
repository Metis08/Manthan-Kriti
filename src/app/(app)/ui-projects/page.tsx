import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { uiProjects } from "@/lib/data";
import type { UIProject } from "@/lib/types";
import { cn } from "@/lib/utils";
import { MoreHorizontal, PlusCircle } from "lucide-react";

const statusStyles: Record<UIProject['status'], string> = {
    'In Progress': 'bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30',
    'Completed': 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30',
    'Pending': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30',
}

export default function UIProjectsPage() {
  return (
    <div className="container mx-auto py-4">
        <PageHeader title="UI Projects">
            <Button>
                <PlusCircle />
                New UI Project
            </Button>
        </PageHeader>
        <Card>
            <CardHeader>
                <CardTitle>Project Management</CardTitle>
                <CardDescription>Track your UI generation tasks and results.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Project Name</TableHead>
                            <TableHead className="hidden md:table-cell">Description</TableHead>
                            <TableHead className="hidden sm:table-cell">Status</TableHead>
                            <TableHead className="hidden lg:table-cell">Last Updated</TableHead>
                            <TableHead>
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {uiProjects.map((project) => (
                            <TableRow key={project.id}>
                                <TableCell className="font-medium text-foreground">{project.name}</TableCell>
                                <TableCell className="hidden md:table-cell text-muted-foreground">{project.description}</TableCell>
                                <TableCell className="hidden sm:table-cell">
                                    <Badge variant="outline" className={cn(statusStyles[project.status])}>
                                        {project.status}
                                    </Badge>
                                </TableCell>
                                <TableCell className="hidden lg:table-cell text-muted-foreground">{project.lastUpdated}</TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button aria-haspopup="true" size="icon" variant="ghost">
                                                <MoreHorizontal className="h-4 w-4" />
                                                <span className="sr-only">Toggle menu</span>
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem>View Project</DropdownMenuItem>
                                            <DropdownMenuItem>Edit</DropdownMenuItem>
                                            <DropdownMenuItem className="text-destructive focus:text-destructive-foreground focus:bg-destructive">Delete</DropdownMenuItem>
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
