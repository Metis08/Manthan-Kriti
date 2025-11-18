
'use server';

/**
 * @fileOverview A flow that answers questions about the codebase by understanding code and documentation, or answers general questions.
 *
 * - answerCodebaseQuestion - A function that handles the question answering process.
 * - AnswerCodebaseQuestionInput - The input type for the answerCodebaseQuestion function.
 * - AnswerCodebaseQuestionOutput - The return type for the answerCodebaseQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { analyzeRepository } from './analyze-repository';

const AnswerCodebaseQuestionInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
  repositoryName: z.string().optional().describe('The name of the repository to use as context.'),
  codeContext: z.string().optional().describe('Relevant code snippets or file paths for context.'),
  documentationContext: z.string().optional().describe('Relevant documentation snippets for context.'),
});
export type AnswerCodebaseQuestionInput = z.infer<typeof AnswerCodebaseQuestionInputSchema>;

const AnswerCodebaseQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, incorporating context if provided.'),
});
export type AnswerCodebaseQuestionOutput = z.infer<typeof AnswerCodebaseQuestionOutputSchema>;

export async function answerCodebaseQuestion(input: AnswerCodebaseQuestionInput): Promise<AnswerCodebaseQuestionOutput> {
  return answerCodebaseQuestionFlow(input);
}

const answerCodebaseQuestionPrompt = ai.definePrompt({
  name: 'answerCodebaseQuestionPrompt',
  input: {schema: AnswerCodebaseQuestionInputSchema},
  output: {schema: AnswerCodebaseQuestionOutputSchema},
  prompt: `You are an AI assistant.
  {{#if repositoryName}}
  You are an expert developer helping a user understand their codebase.
  Use the provided project summary and file documentation to answer the question as accurately as possible.

  Project Summary:
  {{{documentationContext}}}

  {{else if codeContext}}
  You are an expert developer helping a user understand their codebase.
  Use the provided code and documentation context to answer the question as accurately as possible.
  
  Code Context:
  {{{codeContext}}}

  {{#if documentationContext}}
  Documentation Context:
  {{{documentationContext}}}
  {{/if}}

  {{else}}
  Answer the following question.
  {{/if}}
  
  Question: {{{question}}}
  `,
});

const answerCodebaseQuestionFlow = ai.defineFlow(
  {
    name: 'answerCodebaseQuestionFlow',
    inputSchema: AnswerCodebaseQuestionInputSchema,
    outputSchema: AnswerCodebaseQuestionOutputSchema,
  },
  async ({ question, repositoryName }) => {
    let documentationContext: string | undefined;

    if (repositoryName) {
      // 1. Analyze the repository to get the full context.
      const analysis = await analyzeRepository({ repositoryName });
      
      // 2. Format the context for the prompt.
      const fileDocs = analysis.files.map(f => `File: ${f.filePath}\nDocumentation: ${f.documentation}`).join('\n\n---\n\n');
      documentationContext = `Repository Summary:\n${analysis.repositorySummary}\n\nFile-by-File Documentation:\n${fileDocs}`;
    }

    // 3. Call the prompt with the question and the fetched context.
    const {output} = await answerCodebaseQuestionPrompt({
      question,
      repositoryName, // Pass repositoryName to select the correct prompt template
      documentationContext,
    });
    
    return output!;
  }
);
