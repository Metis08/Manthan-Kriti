import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { documentations } from "@/lib/data";
import { Search } from "lucide-react";

export default function DocumentationPage() {
  return (
    <div className="container mx-auto py-4">
      <PageHeader title="Documentation">
        <div className="relative w-full max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search documentation..." className="pl-10" />
        </div>
      </PageHeader>
      <div className="grid gap-6">
        {documentations.map((doc) => (
          <Card key={doc.id}>
            <CardHeader>
              <CardTitle className="font-mono text-lg text-accent">{doc.filePath}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {doc.content}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
