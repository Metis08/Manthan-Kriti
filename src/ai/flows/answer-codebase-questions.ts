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
    let documentationContext = '';
    const messages: any[] = [];

    if (repositoryName) {
      messages.push({
        role: 'system',
        content: [{ text: "You are an expert developer helping a user understand their codebase. Use the provided project summary and file documentation to answer the question as accurately as possible. Your response should be a JSON object with a single key 'answer'."}]
      });

      // 1. Analyze the repository to get the full context.
      const analysis = await analyzeRepository({ repositoryName });
      
      // 2. Format the context for the prompt.
      const fileDocs = analysis.files.map(f => `File: ${f.filePath}\nDocumentation: ${f.documentation}`).join('\n\n---\n\n');
      documentationContext = `Repository Summary:\n${analysis.repositorySummary}\n\nFile-by-File Documentation:\n${fileDocs}`;

      messages.push({
        role: 'user',
        content: [{ text: `Project Context:\n${documentationContext}\n\nQuestion: ${question}` }]
      });

    } else {
        messages.push({
            role: 'system',
            content: [{ text: "You are an AI assistant. Your response should be a JSON object with a single key 'answer'." }]
        });
        messages.push({
            role: 'user',
            content: [{ text: `Question: ${question}` }]
        });
    }


    // 3. Call the model with the question and the fetched context.
    const {output} = await ai.generate({
        messages: messages,
        model: 'googleai/chat-bison-001',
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
