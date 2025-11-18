
'use client';
import { useEffect, useState, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { analyzeRepository, AnalyzeRepositoryOutput } from '@/ai/flows/analyze-repository';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { MermaidDiagram } from '@/components/mermaid-diagram';

export default function AnalysisPage() {
  const params = useParams();
  const [analysisResult, setAnalysisResult] = useState<AnalyzeRepositoryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const repositoryName = useMemo(() => {
    if (!params.repo) return '';
    const repoPath = Array.isArray(params.repo) ? params.repo.join('/') : params.repo;
    return decodeURIComponent(repoPath);
  }, [params.repo]);

  useEffect(() => {
    const performAnalysis = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await analyzeRepository({ repositoryName });
        setAnalysisResult(result);
      } catch (e) {
        console.error("Analysis failed:", e);
        setError("Failed to analyze the repository. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    if (repositoryName) {
      performAnalysis();
    } else {
      // If there's no repository name, stop loading and show an empty state.
      setIsLoading(false);
    }
  }, [repositoryName]);

  const renderLoadingState = () => (
    <div className="space-y-6">
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/2" />
                 <Skeleton className="h-4 w-1/3" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-20 w-full" />
                </div>
                <div className="space-y-2">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-20 w-full" />
                </div>
            </CardContent>
        </Card>
    </div>
  );

  const renderEmptyState = () => (
    <Card>
      <CardHeader>
        <CardTitle>No Repository Selected</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Please select a repository from the{' '}
          <a href="/repositories" className="text-primary underline">
            Repositories
          </a>{' '}
          page to start an analysis.
        </p>
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto py-4">
      <PageHeader title={isLoading ? 'Analyzing...' : repositoryName ? `Analysis for ${repositoryName}` : 'Analysis'} />
      
      {isLoading ? (
        renderLoadingState()
      ) : error ? (
        <Card className="bg-destructive/10 border-destructive">
            <CardHeader>
                <CardTitle className="text-destructive">Analysis Failed</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-destructive-foreground">{error}</p>
            </CardContent>
        </Card>
      ) : analysisResult && repositoryName ? (
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Repository Summary</CardTitle>
              <CardDescription>A high-level overview of the project structure and purpose.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {analysisResult.repositorySummary}
              </p>
            </CardContent>
          </Card>

          {analysisResult.architectureDiagram && (
             <Card>
                <CardHeader>
                    <CardTitle>Architecture Diagram</CardTitle>
                    <CardDescription>A visual representation of the project's components and flow.</CardDescription>
                </CardHeader>
                <CardContent>
                    <MermaidDiagram chart={analysisResult.architectureDiagram} />
                </CardContent>
             </Card>
          )}

          <Card>
            <CardHeader>
                <CardTitle>File-by-File Documentation</CardTitle>
                <CardDescription>Auto-generated documentation for individual files.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full">
                    {analysisResult.files.map((file, index) => (
                        <AccordionItem value={`item-${index}`} key={index}>
                            <AccordionTrigger className="font-mono text-sm text-accent hover:no-underline">
                                {file.filePath}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                                {file.documentation}
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </CardContent>
          </Card>
        </div>
      ) : (
        renderEmptyState()
      )}
    </div>
  );
}
