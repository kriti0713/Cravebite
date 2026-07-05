import express from "express";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { ragGraph } from "./lib/ragGraph";
import { verifyIndex } from "./lib/pinecone";
import * as dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-key-12345";
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

// Verify Pinecone index configuration on startup
verifyIndex().then((ok) => {
  if (ok) {
    console.log("[Pinecone] Vector index verified successfully.");
  } else {
    console.log("[Pinecone] Warning: Target index might not be configured yet.");
  }
});

// Middleware to authenticate JWT tokens
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    // For educational testing ease, fallback to guest if no token is provided
    req.user = { id: "guest-user-id", email: "guest@example.com", name: "Guest Developer" };
    return next();
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: "Invalid or expired token" });
    req.user = user;
    next();
  });
};

// --- AUTHENTICATION ROUTES ---

app.post("/api/auth/register", async (req: any, res: any) => {
  const { email, password, name } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        profile: {
          create: {
            bio: "Student learning Retrieval-Augmented Generation.",
          },
        },
      },
    });

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Internal server error during registration" });
  }
});

app.post("/api/auth/login", async (req: any, res: any) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: { id: user.id, email: user.email, name: user.name } });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error during login" });
  }
});

// --- RAG GRAPH FLOW ROUTES ---

// 1. Initialize RAG workflow
app.post("/api/rag/initiate", authenticateToken, async (req: any, res: any) => {
  const { documentText, query, settings } = req.body;
  const threadId = req.body.threadId || `thread_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const finalSettings = {
    chunkSize: Number(settings?.chunkSize) || 500,
    chunkOverlap: Number(settings?.chunkOverlap) || 50,
    topK: Number(settings?.topK) || 3,
  };

  try {
    console.log(`[API/initiate] Starting graph for thread: ${threadId}`);
    
    // Save state config in LangGraph checkpoint memory
    await ragGraph.updateState(
      { configurable: { thread_id: threadId } },
      {
        documentText: documentText || "",
        chunks: [],
        embeddings: [],
        query: query || "",
        retrievedContext: [],
        generation: "",
        currentNode: "START",
        inspectionMode: false,
        settings: finalSettings,
        userId: req.user.id,
      }
    );

    const graphState = await ragGraph.getState({ configurable: { thread_id: threadId } });
    res.json({ threadId, state: graphState.values });
  } catch (error: any) {
    console.error("Error initiating RAG pipeline:", error);
    res.status(500).json({ error: error.message || "Failed to initiate pipeline" });
  }
});

// 2. Step forward - Runs the next node and triggers HITL pause
app.post("/api/rag/step", authenticateToken, async (req: any, res: any) => {
  const { threadId } = req.body;
  if (!threadId) {
    return res.status(400).json({ error: "threadId is required" });
  }

  try {
    console.log(`[API/step] Running next node in thread: ${threadId}`);
    
    // Run the graph. It will execute the next step and stop at an interrupt or END
    await ragGraph.invoke(null, { configurable: { thread_id: threadId } });

    // Fetch the updated state
    const graphState = await ragGraph.getState({ configurable: { thread_id: threadId } });
    const values = graphState.values;

    // Log progress in DB if a node was completed
    if (values.currentNode && values.currentNode !== "START" && req.user.id !== "guest-user-id") {
      try {
        await prisma.learningProgress.create({
          data: {
            userId: req.user.id,
            nodeId: values.currentNode,
            completed: true,
            customParamsUsed: JSON.stringify(values.settings),
          },
        });
      } catch (dbErr) {
        console.error("Failed to log learning progress in DB:", dbErr);
      }
    }

    res.json({ threadId, state: values });
  } catch (error: any) {
    console.error("Error stepping through RAG pipeline:", error);
    res.status(500).json({ error: error.message || "Failed to step through pipeline" });
  }
});

// 3. Resume RAG workflow with modified parameters
app.post("/api/rag/resume", authenticateToken, async (req: any, res: any) => {
  const { threadId, query, settings } = req.body;
  if (!threadId) {
    return res.status(400).json({ error: "threadId is required" });
  }

  try {
    console.log(`[API/resume] Resuming thread: ${threadId} with new parameters`);

    // Fetch current state to see what we're updating
    const currentState = await ragGraph.getState({ configurable: { thread_id: threadId } });
    
    const updatedSettings = {
      chunkSize: Number(settings?.chunkSize) || currentState.values.settings?.chunkSize || 500,
      chunkOverlap: Number(settings?.chunkOverlap) || currentState.values.settings?.chunkOverlap || 50,
      topK: Number(settings?.topK) || currentState.values.settings?.topK || 3,
    };

    // Update state parameters & reset inspection mode interrupt
    await ragGraph.updateState(
      { configurable: { thread_id: threadId } },
      {
        query: query !== undefined ? query : currentState.values.query,
        settings: updatedSettings,
        inspectionMode: false, // Reset interrupt flag to resume supervisor routing
      }
    );

    // Resume execution
    await ragGraph.invoke(null, { configurable: { thread_id: threadId } });

    // Retrieve state after execution
    const updatedState = await ragGraph.getState({ configurable: { thread_id: threadId } });
    
    res.json({ threadId, state: updatedState.values });
  } catch (error: any) {
    console.error("Error resuming RAG pipeline:", error);
    res.status(500).json({ error: error.message || "Failed to resume pipeline" });
  }
});

// 4. Retrieve student progress analytics
app.get("/api/rag/progress", authenticateToken, async (req: any, res: any) => {
  if (req.user.id === "guest-user-id") {
    return res.json({
      completedSteps: ["INGESTION", "RETRIEVAL"],
      customParamsLog: [{ chunkSize: 500, chunkOverlap: 50, topK: 3 }],
      isGuest: true,
    });
  }

  try {
    const progressList = await prisma.learningProgress.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
    });

    const completedNodes = Array.from(new Set(progressList.map((p) => p.nodeId)));
    const history = progressList.map((p) => ({
      nodeId: p.nodeId,
      settings: JSON.parse(p.customParamsUsed),
      timestamp: p.createdAt,
    }));

    res.json({
      completedSteps: completedNodes,
      customParamsLog: history,
      isGuest: false,
    });
  } catch (error: any) {
    console.error("Error fetching progress:", error);
    res.status(500).json({ error: "Failed to fetch student progress analytics" });
  }
});

// Seed static developer account for testing Ease
async function seedDefaultUser() {
  try {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      const hashedPassword = await bcrypt.hash("Password123", 10);
      await prisma.user.create({
        data: {
          email: "test@example.com",
          password: hashedPassword,
          name: "Test Student",
          profile: {
            create: {
              bio: "Default seeder account for learning RAG architectures.",
            },
          },
        },
      });
      console.log("[DB] Seeded test account: test@example.com / Password123");
    }
  } catch (err) {
    console.error("Failed to seed initial user db:", err);
  }
}

// Start Server and migrate/seed
const server = app.listen(PORT, async () => {
  console.log(`[Server] Educational RAG API running on http://localhost:${PORT}`);
  // Seed the user table
  await seedDefaultUser();
});
