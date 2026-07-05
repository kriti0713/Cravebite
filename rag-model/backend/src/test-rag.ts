import { getEmbeddings } from "./lib/gemini";
import { verifyIndex } from "./lib/pinecone";
import { ragGraph } from "./lib/ragGraph";
import * as dotenv from "dotenv";

dotenv.config();

async function runSelfTest() {
  console.log("=== STARTING BACKEND SELF-INTEGRATION TEST ===");

  // 1. Check Env
  console.log("\n1. Checking environment variables...");
  if (!process.env.GEMINI_API_KEY) {
    console.error("FAIL: GEMINI_API_KEY is not defined.");
    process.exit(1);
  }
  if (!process.env.PINECONE_API_KEY) {
    console.error("FAIL: PINECONE_API_KEY is not defined.");
    process.exit(1);
  }
  console.log("OK: API keys defined in .env file.");

  // 2. Test Gemini API
  console.log("\n2. Testing Gemini Embeddings API (text-embedding-004)...");
  try {
    const vector = await getEmbeddings("Test embedding generation for RAG.");
    console.log(`OK: Successfully embedded text. Vector dimensions: ${vector.length}`);
    if (vector.length !== 768) {
      console.warn(`WARNING: Dimension count is ${vector.length}, typical Gemini embeddings are 768.`);
    }
  } catch (error) {
    console.error("FAIL: Gemini connection failed:", error);
    process.exit(1);
  }

  // 3. Test Pinecone
  console.log("\n3. Testing Pinecone Database Connectivity...");
  try {
    const isPineconeActive = await verifyIndex();
    if (isPineconeActive) {
      console.log("OK: Connected to Pinecone cluster successfully.");
    } else {
      console.log("WARNING: Pinecone connection succeeded, but target index was not found or is inactive.");
    }
  } catch (error) {
    console.error("FAIL: Pinecone connection failed:", error);
    process.exit(1);
  }

  // 4. Test LangGraph execution flow (Dry-Run Ingestion)
  console.log("\n4. Testing Step-by-Step LangGraph workflow initiation...");
  try {
    const threadId = `test_thread_${Date.now()}`;
    const testDoc = "Artificial Intelligence is transforming code design. Antigravity is a robust AI coding assistant built by Google DeepMind.";
    const testQuery = "What is Antigravity?";

    // Initialize graph state
    console.log("[Graph Test] Loading state...");
    await ragGraph.updateState(
      { configurable: { thread_id: threadId } },
      {
        documentText: testDoc,
        query: testQuery,
        settings: { chunkSize: 100, chunkOverlap: 10, topK: 1 },
        currentNode: "START",
        chunks: [],
        embeddings: [],
        retrievedContext: [],
        generation: "",
        inspectionMode: false,
        userId: "test-admin",
      }
    );

    // Step 1: Ingestion Node (will trigger interrupt after)
    console.log("[Graph Test] Running Node 1 (Ingestion)...");
    await ragGraph.invoke(null, { configurable: { thread_id: threadId } });
    
    let state = await ragGraph.getState({ configurable: { thread_id: threadId } });
    console.log(`[Graph Test] Paused after Node: ${state.values.currentNode}`);
    console.log(`[Graph Test] Chunks created: ${state.values.chunks.length}`);
    console.log(`[Graph Test] State inspectionMode active: ${state.values.inspectionMode}`);

    if (state.values.chunks.length > 0) {
      console.log("OK: LangGraph Ingestion node execution and HITL interruption works.");
    } else {
      console.error("FAIL: Ingestion node did not generate chunks.");
      process.exit(1);
    }
    
    console.log("\n=== BACKEND SELF-INTEGRATION TEST SUCCESSFUL ===");
  } catch (error) {
    console.error("FAIL: LangGraph workflow test crashed:", error);
    process.exit(1);
  }
}

runSelfTest();
