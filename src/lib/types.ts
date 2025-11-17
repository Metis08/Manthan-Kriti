export type Repository = {
  id: string;
  name: string;
  description: string;
  language: string;
  stars: number;
  lastCommit: string;
};

export type CodeFile = {
  id: string;
  path: string;
  description: string;
};

export type Documentation = {
  id: string;
  filePath: string;
  content: string;
};

export type QuestionAnswer = {
  id: string;
  question: string;
  answer: string;
};

export type UIProject = {
  id: string;
  name: string;
  description: string;
  status: 'In Progress' | 'Completed' | 'Pending';
  lastUpdated: string;
};
