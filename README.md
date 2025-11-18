# Code Insights: AI-Powered Code Analysis

Code Insights is a Next.js application designed to help developers understand, document, and interact with their codebases using the power of generative AI. It connects to GitHub repositories, analyzes the code, generates documentation, and provides an interactive Q&A interface to answer questions about the project.

## Features

- **GitHub Repository Integration**: Connect to public GitHub repositories by providing a username.
- **AI-Powered Code Analysis**: Utilizes Genkit and Google's Gemini models to analyze code files and generate insights.
- **Automated Documentation**: Automatically generates documentation for individual files and a high-level summary for the entire repository.
- **Interactive Q&A**: (Planned) An interface to ask natural language questions about the codebase.
- **Firebase Integration**: Uses Firebase Authentication for user management and Firestore for data storage.
- **Modern UI**: Built with Next.js, React, Tailwind CSS, and shadcn/ui for a clean and responsive user experience.

## Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **AI/Generative**: [Genkit](https://firebase.google.com/docs/genkit) with [Google AI (Gemini)](https://ai.google.dev/)
- **Backend & Auth**: [Firebase](https://firebase.google.com/) (Authentication, Firestore)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/guide/packages/lucide-react)
- **Language**: [TypeScript](https://www.typescriptlang.org/)

## Prerequisites

Before you begin, ensure you have the following installed on your local machine:
- [Node.js](https://nodejs.org/en) (v18 or later recommended)
- [npm](https://www.npmjs.com/) (or yarn/pnpm)

## Getting Started

Follow these steps to set up and run the project locally.

### 1. Installation

First, install the project dependencies using npm:

```bash
npm install
```

### 2. Environment Variables

This project requires environment variables to connect to Firebase and the Google AI services.

Create a new file named `.env` in the root of the project and add the following variables:

```env
# Google AI API Key for Genkit
# Get yours from Google AI Studio: https://makersuite.google.com/app/apikey
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

> **Important**: Your Firebase project configuration is already included in `src/firebase/config.ts`. The application is set up to work with a pre-configured Firebase project.

### 3. Running the Development Servers

This project requires two separate terminal sessions to run concurrently: one for the Next.js frontend and one for the Genkit AI flows.

**Terminal 1: Start the Next.js App**

This command starts the web application on [http://localhost:9002](http://localhost:9002).

```bash
npm run dev
```

**Terminal 2: Start the Genkit AI Flows**

This command starts the Genkit development server, which makes the AI flows available for the Next.js application to call.

```bash
npm run genkit:watch
```

Genkit will start its own UI, typically on `http://localhost:4000`, where you can inspect, run, and debug your AI flows.

Once both servers are running, you can access the application in your browser at `http://localhost:9002`.

## Project Structure

Here is an overview of the key directories and files in the project:

```
.
├── src
│   ├── app/                # Next.js App Router: pages and layouts
│   │   ├── (app)/          # Authenticated application routes
│   │   ├── layout.tsx      # Root layout
│   │   └── page.tsx        # Main landing page
│   │
│   ├── ai/                 # All Genkit-related code
│   │   ├── flows/          # Individual Genkit flows for specific AI tasks
│   │   └── genkit.ts       # Genkit initialization and configuration
│   │
│   ├── components/         # Reusable React components
│   │   ├── layout/         # Layout-specific components (header, sidebar)
│   │   └── ui/             # Core UI components from shadcn/ui
│   │
│   ├── firebase/           # Firebase configuration and custom hooks
│   │   ├── config.ts       # Firebase project configuration
│   │   ├── provider.tsx    # Firebase context provider
│   │   └── index.ts        # Barrel file for exporting Firebase utilities
│   │
│   ├── hooks/              # Custom React hooks
│   │
│   └── lib/                # Shared libraries, types, and utility functions
│       ├── data.ts         # Mock data for UI development
│       └── types.ts        # TypeScript type definitions
│
├── docs/
│   └── backend.json        # Schema definitions for data entities
│
├── firestore.rules         # Firestore security rules
├── next.config.ts          # Next.js configuration
└── tailwind.config.ts      # Tailwind CSS configuration
```
