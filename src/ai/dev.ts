
import { config } from 'dotenv';
config();

import '@/ai/flows/get-github-repositories.ts';
import '@/ai/flows/analyze-repository';
import '@/ai/github-utils';

