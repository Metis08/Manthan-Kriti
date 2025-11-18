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

Your response must be a JSON object with a single key "documentation" containing the generated documentation as a string.

File Path: ${filePath}
Code:
${code}
`;

    const { output } = await ai.generate({
        messages: [{ role: 'user', content: [{ text: userMessage }] }],
        model: 'googleai/chat-bison-001',
    });

    try {
        if (output) {
            // The model output is a string, which we need to parse as JSON.
            const jsonResponse = JSON.parse(output as string);
            // Validate the parsed object against our Zod schema
            const parsed = GenerateDocumentationOutputSchema.parse(jsonResponse);
            return parsed;
        }
    } catch (e) {
        console.error("Failed to parse documentation response:", e);
        console.error("Raw model output:", output);
        // If parsing fails, wrap the raw output in the expected structure.
        if (typeof output === 'string') {
            return { documentation: output };
        }
        return { documentation: 'Could not parse documentation from AI response.' };
    }

    return { documentation: 'Could not generate documentation for this file.' };
  }
);
