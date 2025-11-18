
import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-code-files.ts';
import '@/ai/flows/generate-documentation.ts';
import '@/ai/flows/answer-codebase-questions.ts';
import '@/ai/flows/get-github-repositories.ts';
import '@/ai/flows/analyze-repository';
import '@/ai/github-utils';
