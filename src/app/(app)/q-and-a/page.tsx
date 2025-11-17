import { PageHeader } from "@/components/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { qAndA } from "@/lib/data";
import { Sparkles } from "lucide-react";

export default function QandAPage() {
  return (
    <div className="container mx-auto py-4">
      <PageHeader title="Codebase Q &amp; A" />
      <div className="grid gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Ask a Question</CardTitle>
                <CardDescription>Get instant answers about your codebase from the AI assistant.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="grid gap-4">
                    <Textarea placeholder="e.g., 'How does the authentication flow work?'" rows={4} />
                    <Button className="w-fit self-end">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Ask AI
                    </Button>
                </form>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle>Knowledge Base</CardTitle>
                <CardDescription>Browse previously asked questions and answers.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {qAndA.map(item => (
                        <AccordionItem value={`item-${item.id}`} key={item.id}>
                            <AccordionTrigger className="text-left hover:no-underline">
                                {item.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground leading-relaxed">
                                {item.answer}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
