import { StateGraph, MemorySaver } from "@langchain/langgraph";
import { getBatchEmbeddings, getEmbeddings, generateAnswer } from "./gemini";
import { upsertDocumentVectors, querySimilarity } from "./pinecone";

// Define the state schema interface for TypeScript type safety
export interface GraphState {
  documentText: string;
  chunks: string[];
  embeddings: number[][];
  query: string;
  retrievedContext: Array<{ text: string; score: number }>;
  generation: string;
  currentNode: string;
  inspectionMode: boolean;
  settings: { chunkSize: number; chunkOverlap: number; topK: number };
  userId: string;
}

// Define the StateGraph channels matching the GraphState interface
const graphStateChannels = {
  documentText: {
    reducer: (x: string, y: string) => y ?? x,
    default: () => "",
  },
  chunks: {
    reducer: (x: string[], y: string[]) => y ?? x,
    default: () => [],
  },
  embeddings: {
    reducer: (x: number[][], y: number[][]) => y ?? x,
    default: () => [],
  },
  query: {
    reducer: (x: string, y: string) => y ?? x,
    default: () => "",
  },
  retrievedContext: {
    reducer: (x: Array<{ text: string; score: number }>, y: Array<{ text: string; score: number }>) => y ?? x,
    default: () => [],
  },
  generation: {
    reducer: (x: string, y: string) => y ?? x,
    default: () => "",
  },
  currentNode: {
    reducer: (x: string, y: string) => y ?? x,
    default: () => "START",
  },
  inspectionMode: {
    reducer: (x: boolean, y: boolean) => y ?? x,
    default: () => false,
  },
  settings: {
    reducer: (
      x: { chunkSize: number; chunkOverlap: number; topK: number },
      y: { chunkSize: number; chunkOverlap: number; topK: number }
    ) => y ?? x,
    default: () => ({ chunkSize: 500, chunkOverlap: 50, topK: 3 }),
  },
  userId: {
    reducer: (x: string, y: string) => y ?? x,
    default: () => "",
  },
};

/**
 * Educational text splitter to segment documents semantically by characters
 */
export function splitTextIntoChunks(text: string, chunkSize: number, chunkOverlap: number): string[] {
  if (chunkSize <= 0) return [text];
  if (chunkOverlap >= chunkSize) chunkOverlap = chunkSize - 1;

  const chunks: string[] = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + chunkSize;
    if (endIndex > text.length) {
      endIndex = text.length;
    }
    chunks.push(text.slice(startIndex, endIndex));
    startIndex += chunkSize - chunkOverlap;
  }

  return chunks;
}

// Node 1: Ingestion Agent (Document Processing)
async function ingestionNode(state: GraphState) {
  console.log("[Node: Ingestion] Processing document...");
  const { documentText, settings, userId } = state;
  
  if (!documentText) {
    throw new Error("No document text provided for ingestion.");
  }

  // 1. Chunking
  const chunks = splitTextIntoChunks(documentText, settings.chunkSize, settings.chunkOverlap);
  console.log(`[Node: Ingestion] Split document into ${chunks.length} chunks.`);

  // 2. Embedding (using batched calls to optimize quota)
  console.log(`[Node: Ingestion] Generating embeddings for chunks...`);
  const embeddings = await getBatchEmbeddings(chunks);

  // 3. Storage in Pinecone
  console.log(`[Node: Ingestion] Upserting vectors into Pinecone...`);
  const pineconeRecords = chunks.map((chunk, idx) => ({
    id: `chunk-${userId || "guest"}-${idx}-${Date.now()}`,
    values: embeddings[idx],
    metadata: {
      text: chunk,
      userId: userId || "guest",
    },
  }));

  await upsertDocumentVectors(pineconeRecords);

  return {
    chunks,
    embeddings,
    currentNode: "INGESTION",
    inspectionMode: true, // Pause for user review
  };
}

// Node 2: Retrieval Agent
async function retrievalNode(state: GraphState) {
  console.log("[Node: Retrieval] Performing similarity search...");
  const { query, settings } = state;

  if (!query) {
    throw new Error("No query provided for retrieval.");
  }

  // 1. Embed query string
  console.log(`[Node: Retrieval] Embedding query: "${query}"`);
  const queryEmbedding = await getEmbeddings(query);

  // 2. Similarity search in Pinecone
  console.log(`[Node: Retrieval] Running cosine similarity query in Pinecone (topK: ${settings.topK})...`);
  const matches = await querySimilarity(queryEmbedding, settings.topK);

  // 3. Format results into Context
  const retrievedContext = matches.map((match) => ({
    text: match.metadata?.text || "",
    score: match.score || 0,
  }));

  console.log(`[Node: Retrieval] Retrieved ${retrievedContext.length} matching chunks.`);

  return {
    retrievedContext,
    currentNode: "RETRIEVAL",
    inspectionMode: true, // Pause for user review
  };
}

// Node 3: Generation Agent
async function generationNode(state: GraphState) {
  console.log("[Node: Generation] Generating grounded answer...");
  const { query, retrievedContext } = state;

  if (retrievedContext.length === 0) {
    return {
      generation: "I cannot find the answer in the provided document chunks (No context retrieved).",
      currentNode: "GENERATION",
      inspectionMode: false,
    };
  }

  // 1. Compile context text block
  const contextStr = retrievedContext.map((c, i) => `[Chunk ${i + 1}]:\n${c.text}`).join("\n\n");

  // 2. Generate single pass LLM answer
  console.log("[Node: Generation] Invoking Gemini 2.5 Flash...");
  const answer = await generateAnswer(query, contextStr);

  return {
    generation: answer,
    currentNode: "GENERATION",
    inspectionMode: false,
  };
}

// Supervisor router - acts as the programmatic hub to route state graph
function supervisorRouter(state: GraphState) {
  console.log(`[Supervisor] Reviewing State. CurrentNode: ${state.currentNode}, Chunks: ${state.chunks.length}, Retrieved: ${state.retrievedContext.length}, Generation: ${state.generation ? "Yes" : "No"}`);
  
  if (state.documentText && state.chunks.length === 0) {
    return "ingestionNode";
  }
  
  if (state.query && state.retrievedContext.length === 0) {
    return "retrievalNode";
  }
  
  if (state.retrievedContext.length > 0 && !state.generation) {
    return "generationNode";
  }
  
  return "__end__";
}

// Instantiate the workflow graph using standard channels config for compatibility
const workflow = new StateGraph<GraphState>({
  channels: graphStateChannels,
})
  .addNode("ingestionNode", ingestionNode as any)
  .addNode("retrievalNode", retrievalNode as any)
  .addNode("generationNode", generationNode as any);

// Programmatic supervisor routing
workflow.addConditionalEdges("__start__", supervisorRouter as any);
workflow.addConditionalEdges("ingestionNode", supervisorRouter as any);
workflow.addConditionalEdges("retrievalNode", supervisorRouter as any);
workflow.addConditionalEdges("generationNode", supervisorRouter as any);

// Compile using MemorySaver for Human-in-the-Loop breakpoint memory
const memory = new MemorySaver();

export const ragGraph = workflow.compile({
  checkpointer: memory,
  interruptAfter: ["ingestionNode", "retrievalNode"],
});
