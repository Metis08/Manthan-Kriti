import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { codeFiles } from "@/lib/data";
import { Search } from "lucide-react";
import Link from "next/link";

export default function CodeFilesPage() {
  return (
    <div className="container mx-auto py-4">
      <PageHeader title="Code Files">
        <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search files..." className="pl-10" />
        </div>
      </PageHeader>
      <Card>
        <CardHeader>
            <CardTitle>File Explorer</CardTitle>
            <CardDescription>Browse and search through the files in your repositories.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File Path</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {codeFiles.map((file) => (
                <TableRow key={file.id}>
                  <TableCell className="font-mono text-sm font-medium text-foreground">{file.path}</TableCell>
                  <TableCell className="text-muted-foreground">{file.description}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                        <Link href="/documentation">View Doc</Link>
                    </Button>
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
