import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import * as dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("WARNING: GEMINI_API_KEY is not defined in the environment variables.");
}

// Strictly using gemini-2.5-flash for LLM tasks
export const model = new ChatGoogleGenerativeAI({
  modelName: "gemini-2.5-flash",
  apiKey: apiKey || "dummy-key", // Fallback so server doesn't crash on import
  temperature: 0.2,
});

// Using text-embedding-004 (Gemini's standard embedding model) for vector generation
export const embeddingsModel = new GoogleGenerativeAIEmbeddings({
  modelName: "text-embedding-004",
  apiKey: apiKey || "dummy-key",
});

/**
 * Generates an embedding vector for a single text chunk
 */
export async function getEmbeddings(text: string): Promise<number[]> {
  try {
    const res = await embeddingsModel.embedQuery(text);
    return res;
  } catch (error) {
    console.error("Error generating embeddings for text:", error);
    throw error;
  }
}

/**
 * Generates embeddings in batches to optimize network requests and rate limits
 */
export async function getBatchEmbeddings(texts: string[]): Promise<number[][]> {
  try {
    const res = await embeddingsModel.embedDocuments(texts);
    return res;
  } catch (error) {
    console.error("Error generating batch embeddings:", error);
    throw error;
  }
}

/**
 * Generates a response using Gemini 2.5 Flash with the retrieved context and question
 */
export async function generateAnswer(question: string, context: string): Promise<string> {
  try {
    const prompt = `You are a helpful educational AI assistant. Answer the user's question using ONLY the provided text chunks as context.
If the context does not contain the answer, say "I cannot find the answer in the provided document chunks."

Context:
${context}

User Question: ${question}

Answer:`;

    const response = await model.invoke(prompt);
    // Handle message output depending on the response format returned by langchain
    if (typeof response.content === "string") {
      return response.content;
    } else {
      return JSON.stringify(response.content);
    }
  } catch (error) {
    console.error("Error generating answer from Gemini LLM:", error);
    throw error;
  }
}
