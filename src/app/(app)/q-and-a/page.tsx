
'use client';

import { PageHeader } from "@/components/page-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { qAndA } from "@/lib/data";
import { Bot, Loader2, Sparkles, User } from "lucide-react";
import { useEffect, useState } from "react";
import { answerCodebaseQuestion, AnswerCodebaseQuestionOutput } from "@/ai/flows/answer-codebase-questions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Repository } from "@/lib/types";

const REPO_SESSION_KEY = 'github_repositories';

export default function QandAPage() {
  const [question, setQuestion] = useState('');
  const [lastQuestion, setLastQuestion] = useState('');
  const [answer, setAnswer] = useState<AnswerCodebaseQuestionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [repositories, setRepositories] = useState<Repository[]>([]);

  useEffect(() => {
    // Load repositories from session storage to populate the dropdown
    const storedRepos = sessionStorage.getItem(REPO_SESSION_KEY);
    if (storedRepos) {
      const parsedRepos = JSON.parse(storedRepos);
      setRepositories(parsedRepos);
      if (parsedRepos.length > 0) {
        setSelectedRepo(parsedRepos[0].name);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim() || !selectedRepo) return;

    setIsLoading(true);
    setError(null);
    setAnswer(null);
    setLastQuestion(question);

    try {
      const result = await answerCodebaseQuestion({
        question,
        repositoryName: selectedRepo,
      });
      setAnswer(result);
    } catch (e) {
      console.error("Failed to get answer:", e);
      setError("Sorry, I couldn't get an answer for that. Please try again.");
    } finally {
      setIsLoading(false);
      setQuestion('');
    }
  };

  return (
    <div className="container mx-auto py-4">
      <PageHeader title="Codebase Q & A" />
      <div className="grid gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Ask a Question</CardTitle>
            <CardDescription>Select a repository and get instant answers about your codebase from the AI assistant.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-4" onSubmit={handleSubmit}>
              <Select onValueChange={setSelectedRepo} defaultValue={selectedRepo || undefined} disabled={repositories.length === 0}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a repository to ask about..." />
                </SelectTrigger>
                <SelectContent>
                  {repositories.map(repo => (
                    <SelectItem key={repo.id} value={repo.name}>{repo.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Textarea
                placeholder="e.g., 'How does the authentication flow work?'"
                rows={4}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                disabled={isLoading || !selectedRepo}
              />
              <Button className="w-fit self-end" type="submit" disabled={isLoading || !question.trim() || !selectedRepo}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Asking AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Ask AI
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {(isLoading || error || answer) && (
          <Card>
            <CardHeader>
              <CardTitle>AI Response</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {lastQuestion && (
                  <div className="flex items-start gap-4">
                    <div className="flex size-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <User className="size-4" />
                    </div>
                    <p className="font-semibold">{lastQuestion}</p>
                  </div>
                )}

                <div className="flex items-start gap-4">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Bot className="size-4" />
                    </div>
                  {isLoading && (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Loader2 className="animate-spin" />
                      Thinking...
                    </div>
                  )}
                  {error && <p className="text-destructive">{error}</p>}
                  {answer && <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">{answer.answer}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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
