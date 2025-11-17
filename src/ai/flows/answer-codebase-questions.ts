'use server';

/**
 * @fileOverview A flow that answers questions about the codebase by understanding code and documentation.
 *
 * - answerCodebaseQuestion - A function that handles the question answering process.
 * - AnswerCodebaseQuestionInput - The input type for the answerCodebaseQuestion function.
 * - AnswerCodebaseQuestionOutput - The return type for the answerCodebaseQuestion function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnswerCodebaseQuestionInputSchema = z.object({
  question: z.string().describe('The question about the codebase.'),
  codeContext: z.string().optional().describe('Relevant code snippets or file paths for context.'),
  documentationContext: z.string().optional().describe('Relevant documentation snippets for context.'),
});
export type AnswerCodebaseQuestionInput = z.infer<typeof AnswerCodebaseQuestionInputSchema>;

const AnswerCodebaseQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, incorporating code and documentation context.'),
});
export type AnswerCodebaseQuestionOutput = z.infer<typeof AnswerCodebaseQuestionOutputSchema>;

export async function answerCodebaseQuestion(input: AnswerCodebaseQuestionInput): Promise<AnswerCodebaseQuestionOutput> {
  return answerCodebaseQuestionFlow(input);
}

const answerCodebaseQuestionPrompt = ai.definePrompt({
  name: 'answerCodebaseQuestionPrompt',
  input: {schema: AnswerCodebaseQuestionInputSchema},
  output: {schema: AnswerCodebaseQuestionOutputSchema},
  prompt: `You are an AI assistant helping developers understand a codebase.

  You will be provided with a question, and relevant code snippets and documentation.

  Use the provided information to answer the question as accurately and completely as possible.

  Question: {{{question}}}

  {{#if codeContext}}
  Code Context:
  {{codeContext}}
  {{/if}}

  {{#if documentationContext}}
  Documentation Context:
  {{documentationContext}}
  {{/if}}
  `,
});

const answerCodebaseQuestionFlow = ai.defineFlow(
  {
    name: 'answerCodebaseQuestionFlow',
    inputSchema: AnswerCodebaseQuestionInputSchema,
    outputSchema: AnswerCodebaseQuestionOutputSchema,
  },
  async input => {
    const {output} = await answerCodebaseQuestionPrompt(input);
    return output!;
  }
);
