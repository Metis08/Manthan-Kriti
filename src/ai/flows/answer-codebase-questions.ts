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
});
export type AnswerCodebaseQuestionInput = z.infer<typeof AnswerCodebaseQuestionInputSchema>;

const AnswerCodebaseQuestionOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, incorporating context if provided.'),
});
export type AnswerCodebaseQuestionOutput = z.infer<typeof AnswerCodebaseQuestionOutputSchema>;

export async function answerCodebaseQuestion(input: AnswerCodebaseQuestionInput): Promise<AnswerCodebaseQuestionOutput> {
  return answerCodebaseQuestionFlow(input);
}

const answerCodebaseQuestionFlow = ai.defineFlow(
  {
    name: 'answerCodebaseQuestionFlow',
    inputSchema: AnswerCodebaseQuestionInputSchema,
    outputSchema: AnswerCodebaseQuestionOutputSchema,
  },
  async ({ question, repositoryName }) => {
    let promptText = '';

    if (repositoryName) {
      // 1. Analyze the repository to get the full context.
      const analysis = await analyzeRepository({ repositoryName });
      
      // 2. Format the context for the prompt.
      const fileDocs = analysis.files.map(f => `File: ${f.filePath}\nDocumentation: ${f.documentation}`).join('\n\n---\n\n');
      const documentationContext = `Repository Summary:\n${analysis.repositorySummary}\n\nFile-by-File Documentation:\n${fileDocs}`;

      promptText = `You are an expert developer helping a user understand their codebase. Use the provided project summary and file documentation to answer the question as accurately as possible. Your response must be a JSON object with a single key 'answer'.

Project Context:
${documentationContext}

Question: ${question}`;

    } else {
        promptText = `You are an AI assistant. Answer the user's question. Your response should be a JSON object with a single key 'answer'.

Question: ${question}`;
    }


    // 3. Call the model with the question and the fetched context.
    const {output} = await ai.generate({
        prompt: promptText,
        model: 'googleai/text-bison-001',
    });

    try {
        if (output) {
            const jsonResponse = JSON.parse(output as string);
            const parsed = AnswerCodebaseQuestionOutputSchema.parse(jsonResponse);
            return parsed;
        }
    } catch (e) {
        console.error("Failed to parse answer response:", e);
        console.error("Raw model output:", output);
        // If parsing fails, return the raw output as the answer, assuming it's a string.
        if (typeof output === 'string') {
            return { answer: output };
        }
        return { answer: "I'm sorry, I was unable to parse the answer. Please try again." };
    }
    
    return { answer: "I'm sorry, I was unable to generate an answer. Please try again." };
  }
);
