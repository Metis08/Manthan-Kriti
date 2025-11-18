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

const AnswerCodebaseQuestionInputSchema = z.object({
  question: z.string().describe('The question to be answered.'),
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
  {{#if codeContext}}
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
  async input => {
    const {output} = await answerCodebaseQuestionPrompt(input);
    return output!;
  }
);
