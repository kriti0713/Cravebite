import { Pinecone } from "@pinecone-database/pinecone";
import * as dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.PINECONE_API_KEY || "";
const indexName = process.env.PINECONE_INDEX_NAME || "rag-learning-index";

let pinecone: Pinecone | null = null;

if (apiKey) {
  try {
    pinecone = new Pinecone({ apiKey });
  } catch (error) {
    console.error("Failed to initialize Pinecone client:", error);
  }
} else {
  console.warn("WARNING: PINECONE_API_KEY is not defined in the environment variables.");
}

/**
 * Returns the Pinecone Index instance
 */
export function getIndex() {
  if (!pinecone) {
    throw new Error("Pinecone client is not initialized. Please verify PINECONE_API_KEY.");
  }
  return pinecone.index(indexName);
}

/**
 * Ensures the target Pinecone index is ready and configured.
 * Since programmatic creation requires target host setup, this checks index status
 * and displays instructions/errors if missing.
 */
export async function verifyIndex(): Promise<boolean> {
  if (!pinecone) return false;
  try {
    const listResult = await pinecone.listIndexes();
    const indexExists = listResult.indexes?.some((idx) => idx.name === indexName);
    
    if (!indexExists) {
      console.warn(`
        WARNING: Index "${indexName}" does not exist in your Pinecone account.
        Please create it in your Pinecone Console with:
        - Dimension: 768 (For Gemini text-embedding-004)
        - Metric: Cosine
      `);
      return false;
    }
    return true;
  } catch (error) {
    console.error("Error verifying Pinecone index existence:", error);
    return false;
  }
}

interface VectorRecord {
  id: string;
  values: number[];
  metadata: {
    text: string;
    [key: string]: any;
  };
}

/**
 * Upserts chunk vectors with their text content as metadata
 */
export async function upsertDocumentVectors(vectors: VectorRecord[]): Promise<void> {
  try {
    const index = getIndex();
    await index.upsert(vectors);
  } catch (error) {
    console.error("Error upserting vectors to Pinecone:", error);
    throw error;
  }
}

/**
 * Queries Pinecone for top K similar items
 */
export async function querySimilarity(
  queryVector: number[],
  topK: number
): Promise<Array<{ id: string; score?: number; metadata?: Record<string, any> }>> {
  try {
    const index = getIndex();
    const queryResponse = await index.query({
      vector: queryVector,
      topK,
      includeMetadata: true,
    });
    
    return queryResponse.matches || [];
  } catch (error) {
    console.error("Error running Pinecone querySimilarity:", error);
    throw error;
  }
}
