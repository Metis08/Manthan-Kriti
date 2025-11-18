'use server';
/**
 * @fileOverview This file defines a Genkit flow for summarizing code files.
 *
 * - summarizeCodeFile - A function that takes code file content and returns a summary.
 * - SummarizeCodeFileInput - The input type for the summarizeCodeFile function.
 * - SummarizeCodeFileOutput - The return type for the summarizeCodeFile function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeCodeFileInputSchema = z.object({
  code: z.string().describe('The code to summarize.'),
  language: z.string().describe('The programming language of the code.'),
});
export type SummarizeCodeFileInput = z.infer<typeof SummarizeCodeFileInputSchema>;

const SummarizeCodeFileOutputSchema = z.object({
  summary: z.string().describe('A short summary of the code.'),
});
export type SummarizeCodeFileOutput = z.infer<typeof SummarizeCodeFileOutputSchema>;

export async function summarizeCodeFile(input: SummarizeCodeFileInput): Promise<SummarizeCodeFileOutput> {
  return summarizeCodeFileFlow(input);
}

const summarizeCodeFilePrompt = ai.definePrompt({
  name: 'summarizeCodeFilePrompt',
  input: {schema: SummarizeCodeFileInputSchema},
  output: {schema: SummarizeCodeFileOutputSchema},
  prompt: `You are an expert software developer. Please summarize the following code in a few sentences, highlighting its purpose and functionality. Specify the language of the code.

Language: {{{language}}}
Code:
{{code}}`,
});

const summarizeCodeFileFlow = ai.defineFlow(
  {
    name: 'summarizeCodeFileFlow',
    inputSchema: SummarizeCodeFileInputSchema,
    outputSchema: SummarizeCodeFileOutputSchema,
  },
  async input => {
    const {output} = await summarizeCodeFilePrompt(input);
    return output ?? { summary: 'Could not generate summary.' };
  }
);
