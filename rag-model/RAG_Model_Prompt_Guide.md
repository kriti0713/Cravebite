# Build Guide: Educational RAG Platform with LangGraph & Gemini 2.5 Flash

This guide provides a step-by-step series of prompts designed for AI coding assistants (like Cursor, Gemini, or Claude) to build the Educational RAG (Retrieval-Augmented Generation) application from scratch.

Each prompt contains clear instructions, stack context, and verification checkpoints to ensure a reliable and robust implementation.

---

## Folder Structure Reference

Before starting, the target folder structure for this Next.js 16 project is:

```text
├── prisma/
│   ├── schema.prisma
│   └── dev.db (SQLite)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   └── rag/
│   │   │       ├── initiate/route.ts
│   │   │       ├── step/route.ts
│   │   │       └── resume/route.ts
│   │   ├── dashboard/
│   │   │   page.tsx
│   │   │   layout.tsx
│   │   ├── login/
│   │   │   page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ChunkVisualizer.tsx
│   │   ├── GraphVisualizer.tsx
│   │   ├── Inspector.tsx
│   │   └── ParamPanel.tsx
│   ├── lib/
│   │   ├── gemini.ts
│   │   ├── pinecone.ts
│   │   └── ragGraph.ts
│   └── types/
│       └── rag.ts
├── .env
├── package.json
└── tsconfig.json
```

---

## Phase 1: Project Setup and CSS Architecture

### Prompt 1: Initial Workspace Setup & Dependencies
```text
Create a new Next.js 16 project (App Router, TypeScript, React 19) in the current directory. 
Configure the package.json to install the following dependencies:
1. ORM & Database: prisma, @prisma/client, sqlite3
2. AI & Graph Orchestration: @langchain/langgraph, @langchain/google-genai, @pinecone-database/pinecone
3. Auth: next-auth, bcryptjs, @types/bcryptjs
4. UI & Animations: framer-motion, lucide-react

Write a setup script (or commands) to initialize Next.js and Prisma, then configure tsconfig.json for absolute imports using the `@/*` alias pointing to `./src/*`.
Ensure we are not using Tailwind CSS. Provide the initial folder structure inside the 'src' directory.
```

### Prompt 2: Design System & Custom CSS Variables (`globals.css`)
```text
Write a custom `globals.css` file to implement a premium, dark-mode design system. Avoid Tailwind CSS.
Create a design theme with the following characteristics:
1. Color Palette (Custom Properties):
   - Backgrounds: Dark slate/obsidian (#0A0C10, #121620)
   - Accents: Electric violet/neon purple (#8B5CF6), cyber cyan (#06B6D4), and warm amber (#F59E0B) for warnings/status.
   - Text: Off-white (#F3F4F6) for body, muted slate (#9CA3AF) for details.
2. Typography: Import the Google Fonts 'Outfit' and 'Inter' and configure them as the default font-families.
3. Glassmorphism: Add utility classes/variables for premium frosted-glass cards (backdrop-filter: blur, semi-transparent borders, subtle box shadows).
4. Scrollbars & Resets: Custom minimal scrollbars matching the dark theme, standard box-sizing, and body resets.
5. Micro-animations: Define variables/classes for smooth transitions (all 0.2s ease-in-out) and subtle glowing animations.
```

---

## Phase 2: Database Schema & Authentication Setup

### Prompt 3: Prisma Schema & SQLite Config
```text
Configure Prisma to use SQLite as the database provider. Create a `prisma/schema.prisma` file with the following models:
1. User:
   - id (UUID or auto-incrementing Int)
   - email (string, unique)
   - password (string, hashed)
   - name (string, optional)
   - createdAt & updatedAt
   - Relation to LearningProgress and Profile
2. Profile:
   - id
   - userId (unique relation to User)
   - bio (string, optional)
   - avatarUrl (string, optional)
3. LearningProgress:
   - id
   - userId (relation to User)
   - nodeId (string, e.g., 'ingestion', 'retrieval', 'generation')
   - completed (boolean)
   - customParamsUsed (JSON: stores chunk size, k-value, etc., used by the student)
   - updatedAt

Provide a script to run migrations (`npx prisma migrate dev --name init`) and seed the database with a default test user (test@example.com / Password123).
```

### Prompt 4: NextAuth.js Integration (Credentials Provider)
```text
Set up NextAuth.js authentication using the Credentials Provider.
1. Create the API handler route in `src/app/api/auth/[...nextauth]/route.ts`.
2. Configure authentication using `bcryptjs` to verify user passwords against the SQLite database via Prisma.
3. Keep the session active using JWT strategy. Include the user's `id` and `email` inside the token and session object.
4. Set up the client-side SessionProvider wrapper component and protect the dashboard routes, redirecting unauthenticated users to `/login`.
5. Implement a clean, glassmorphic login page under `src/app/login/page.tsx` displaying email and password fields, styling it completely with custom CSS.
```

---

## Phase 3: Gemini & Pinecone API Connection Layers

### Prompt 5: Gemini 2.5 Flash Utility Client
```text
Create a utility library in `src/lib/gemini.ts` to manage operations with Gemini 2.5 Flash using `@langchain/google-genai` and `@google/generative-ai`.
1. Initialize the Gemini LLM client configured to strictly use the 'gemini-2.5-flash' model. Set temperature to 0.2 for predictable answers.
2. Initialize the Embedding model client using 'text-embedding-004' (or the recommended Gemini embedding model representation).
3. Create helper functions:
   - `getEmbeddings(text: string): Promise<number[]>` to embed a single text chunk.
   - `getBatchEmbeddings(texts: string[]): Promise<number[][]>` to embed text in batches (to optimize API quota consumption).
   - `generateAnswer(prompt: string, context: string): Promise<string>` to construct the prompt and call the LLM in a single pass.
Include proper error handling and logging, verifying that the `GEMINI_API_KEY` is loaded from environment variables.
```

### Prompt 6: Pinecone Vector DB Client Setup
```text
Create a utility in `src/lib/pinecone.ts` to connect to Pinecone vector database.
1. Initialize the `@pinecone-database/pinecone` client using the environment variable `PINECONE_API_KEY`.
2. Write functions to:
   - Check if the target index (e.g., 'rag-learning-index') exists; if not, print a warning or instructions to create it with 768 dimensions (for Gemini embeddings) and Cosine Similarity metric.
   - `upsertDocumentVectors(indexName: string, vectors: Array<{ id: string, values: number[], metadata: Record<string, any> }>): Promise<void>` to store document chunks.
   - `querySimilarity(indexName: string, queryVector: number[], topK: number): Promise<Array<{ id: string, score: number, metadata: Record<string, any> }>>` to perform similarity searches.
```

---

## Phase 4: LangGraph RAG Workflow Engine (Backend)

### Prompt 7: State Annotation and LangGraph Setup
```text
Design the core LangGraph RAG workflow system under `src/lib/ragGraph.ts`.
1. Define the Graph Annotation state (`GraphAnnotation`) containing:
   - `documentText`: string (raw uploaded document content)
   - `chunks`: string[] (tokenized semantic chunks)
   - `embeddings`: number[][] (numerical representation arrays)
   - `query`: string (user query)
   - `retrievedContext`: Array<{ text: string, score: number }> (relevant chunks from Pinecone)
   - `generation`: string (final answer)
   - `currentNode`: string (tracks state position)
   - `inspectionMode`: boolean (true if execution paused for user inspection)
   - `settings`: { chunkSize: number, chunkOverlap: number, topK: number }
2. Create the `StateGraph` configuration structure.
3. Implement the `supervisorAgent` (Router):
   - This must be a deterministic programmatic function (do NOT use LLM routing to conserve quota).
   - It reviews the graph state properties and routes flow to:
     - `ingestionAgent` if a document is present but not chunked/embedded.
     - `retrievalAgent` if a query is present but context is empty.
     - `generationAgent` if context is present but generation is empty.
     - `inspectionNode` (HITL pause breakpoint) between each node step.
     - `END` when the final generation is completed.
```

### Prompt 8: Educational Ingestion, Retrieval, & Generation Nodes
```text
Implement the individual node functions inside the LangGraph (`src/lib/ragGraph.ts`):
1. `ingestionNode`:
   - Split `documentText` into semantic chunks using a character splitter based on user-configured `chunkSize` and `chunkOverlap` settings.
   - Generate embeddings in batches using our Gemini embedding utility.
   - Upsert these vectors to the Pinecone index. Store the plain-text chunk as metadata inside Pinecone.
   - Update state with chunks, dimensions count, and return.
2. `retrievalNode`:
   - Generate an embedding for the user's string `query` using Gemini.
   - Query the Pinecone index using the query embedding vector and retrieval size `topK`.
   - Map results into `retrievedContext` (with raw text and similarity score) and update the state.
3. `generationNode`:
   - Build a structured system prompt combining the retrieved context chunks and user question.
   - Call Gemini 2.5 Flash to synthesize the final answer. Store the response in `generation`.
4. Create human-in-the-loop interrupts after `ingestionNode` and `retrievalNode`. Use LangGraph's compile option with checkpoints (memory saver) to allow pausing execution so students can inspect current state in the browser before resuming.
```

---

## Phase 5: Next.js API Routes for LangGraph

### Prompt 9: Pipeline Execution API Routes
```text
Create API endpoints to initialize and progress the RAG pipeline step-by-step:
1. `POST /api/rag/initiate`: Receives an uploaded file (text/PDF) or query, initializes a new LangGraph compilation instance, sets up memory saver checkpoints, saves the initial parameters, and returns the unique execution thread ID.
2. `GET /api/rag/step`: Executes the next pending node in the LangGraph thread. It should execute the active agent, trigger the breakpoint interrupt, capture the current graph state JSON (including raw numerical embeddings and chunk boundaries), and return it to the client.
3. `POST /api/rag/resume`: Accepts modified parameters from the student (like updated similarity topK or alternative queries), writes them back to the active thread state, resumes the graph execution, runs the next node, and returns the updated state.

Ensure proper exception handling for API limits, Pinecone connectivity issues, and authentication session validation.
```

---

## Phase 6: Interactive Dashboard & HITL UI (Frontend)

### Prompt 10: RAG Pipeline Graph Visualizer Component
```text
Build a React component in `src/components/GraphVisualizer.tsx` to visualize the LangGraph execution flow.
1. Show a visual flowchart/graph representing nodes: START -> INGESTION -> RETRIEVAL -> GENERATION -> END.
2. Highlight the active node, completed nodes, and pending nodes using colored glows matching the dark-theme custom styling (violet, cyan, gray).
3. Implement smooth Framer Motion animations showing a pulsing indicator as data travels between nodes.
4. Render a "Pause / Resume" visual overlay indicating when the application is waiting in Human-In-The-Loop inspection mode.
Use Vanilla CSS (create a corresponding `GraphVisualizer.css` or write local styles in `globals.css`) for layout and aesthetics.
```

### Prompt 11: Inspector and Parameter Panel Components
```text
Create two key components for educational exploration:
1. `ParamPanel.tsx`:
   - Contains sliders for Chunk Size (100 - 1500 chars), Chunk Overlap (0 - 300 chars), and Top K (1 - 10).
   - Includes action buttons: "Initialize Pipeline", "Step Forward", "Modify & Restart".
   - Ensures parameters are dynamically sent to the `/api/rag/resume` or `/api/rag/initiate` endpoints.
2. `Inspector.tsx` (State Inspector):
   - A multi-tabbed visual component showing intermediate states:
     - Tab 1: "Document Chunks" - Shows text sections highlighted with color coding.
     - Tab 2: "Vector Embeddings" - Visualizes the actual float array representing a chunk's embedding (truncated/styled cleanly as a matrix of numbers).
     - Tab 3: "Pinecone Query" - Visualizes the similarity score (cosine distance) of retrieved chunks in a bar chart style.
     - Tab 4: "Prompt Compiler" - Shows the exact compiled prompt (Context + Question template) sent to Gemini.
Ensure interactive elements trigger state changes and render immediately with clean animations.
```

### Prompt 12: Main Dashboard Page Integration
```text
Assemble the user dashboard page in `src/app/dashboard/page.tsx`.
1. Construct a premium grid layout featuring:
   - Sidebar for configuration parameters (`ParamPanel`) and user progress stats.
   - Header with active User profile, progress tracker, and Sign Out button.
   - Center workspace housing the node workflow visualizer (`GraphVisualizer`) and Chat response area.
   - Bottom workspace housing the multi-tab raw data inspector (`Inspector`).
2. Integrate API state selectors using React hooks. The dashboard should poll or fetch the active thread state from Next.js endpoints on user clicks.
3. Style the page with a clean glassmorphic aesthetic (backdrops, translucent dark containers, glowing active states) to deliver an outstanding developer-focused educational experience.
```

---

## Phase 7: Progress Tracking & Final Integration

### Prompt 13: Progress & Quota Optimizations Verification
```text
Build a service inside `src/app/api/rag/progress/route.ts` to log student activity.
1. Each time a node completes (Ingestion, Retrieval, Generation), record a row in the SQLite database via Prisma matching the user's session ID.
2. Track the combinations of chunk sizes and k-vectors that students experiment with to show an "Experiment History" card in the dashboard.
3. Validate API quota safeguards:
   - Ensure the Supervisor Agent is completely code-driven.
   - Confirm embedding calls are batched in groups of 5-10 chunks.
   - Double-check that generation occurs in a single LLM invocation.
Produce verification test prompts to run in a development workspace and log token usage values to stdout.
