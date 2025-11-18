'use server';
/**
 * @fileOverview Flow for generating documentation for code files.
 *
 * - generateDocumentation - A function that generates documentation for a given code file.
 * - GenerateDocumentationInput - The input type for the generateDocumentation function.
 * - GenerateDocumentationOutput - The return type for the generateDocumentation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDocumentationInputSchema = z.object({
  code: z.string().describe('The code file content to generate documentation for.'),
  filePath: z.string().describe('The path to the code file.'),
});
export type GenerateDocumentationInput = z.infer<typeof GenerateDocumentationInputSchema>;

const GenerateDocumentationOutputSchema = z.object({
  documentation: z.string().describe('The generated documentation for the code file.'),
});
export type GenerateDocumentationOutput = z.infer<typeof GenerateDocumentationOutputSchema>;

export async function generateDocumentation(input: GenerateDocumentationInput): Promise<GenerateDocumentationOutput> {
  return generateDocumentationFlow(input);
}

const generateDocumentationFlow = ai.defineFlow(
  {
    name: 'generateDocumentationFlow',
    inputSchema: GenerateDocumentationInputSchema,
    outputSchema: GenerateDocumentationOutputSchema,
  },
  async ({ code, filePath }) => {
    const userMessage = `You are an expert software developer tasked with generating documentation for code files.

Generate clear and concise documentation for the following code file. Include a high-level overview,
explanations of key functions and classes, and any relevant usage examples.

File Path: ${filePath}
Code:
${code}
`;

    const { output } = await ai.generate({
        messages: [{ role: 'user', content: [{ text: userMessage }] }],
        model: 'googleai/chat-bison-001',
        output: {
            schema: GenerateDocumentationOutputSchema,
        }
    });

    return output ?? { documentation: 'Could not generate documentation for this file.' };
  }
);
