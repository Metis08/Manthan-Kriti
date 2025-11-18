'use client';
import { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';
import { Skeleton } from './ui/skeleton';

interface MermaidDiagramProps {
  chart: string;
}

// Generate a random ID for the diagram container
const generateId = () => `mermaid-diagram-${Math.random().toString(36).substr(2, 9)}`;

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const [svg, setSvg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const diagramId = useRef(generateId());

  useEffect(() => {
    // Basic Mermaid configuration
    mermaid.initialize({
      startOnLoad: false,
      theme: 'dark', // Using a dark theme that fits the app's style
      securityLevel: 'loose',
      fontFamily: 'inherit',
      flowchart: {
        useMaxWidth: true,
        htmlLabels: true,
      }
    });

    const renderDiagram = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Ensure chart is valid mermaid syntax before rendering
        if (await mermaid.parse(chart)) {
          const { svg } = await mermaid.render(diagramId.current, chart);
          setSvg(svg);
        } else {
            setError("Invalid diagram syntax.");
        }
      } catch (e: any) {
        console.error('Mermaid rendering failed:', e);
        setError("Failed to render the architecture diagram. The syntax may be invalid.");
        setSvg(null);
      } finally {
        setIsLoading(false);
      }
    };

    renderDiagram();
  }, [chart]);

  if (isLoading) {
    return <Skeleton className="h-64 w-full" />;
  }

  if (error) {
    return <div className="text-destructive p-4 bg-destructive/10 rounded-md">{error}</div>;
  }

  return (
    <div 
        className="w-full flex items-center justify-center [&>svg]:max-w-full [&>svg]:h-auto" 
        dangerouslySetInnerHTML={{ __html: svg ?? '' }} 
    />
  );
}
