"use client";

import React, { useState, useEffect } from "react";
import { useSession, signOut } from "next-auth/react";
import { LogOut, User, Award, Brain, Info, CornerDownRight, CheckCircle2 } from "lucide-react";
import ParamPanel from "@/components/ParamPanel";
import GraphVisualizer from "@/components/GraphVisualizer";
import Inspector from "@/components/Inspector";

export default function Dashboard() {
  const { data: session } = useSession();
  
  // RAG Parameters
  const [chunkSize, setChunkSize] = useState(500);
  const [chunkOverlap, setChunkOverlap] = useState(50);
  const [topK, setTopK] = useState(3);
  const [documentText, setDocumentText] = useState("");
  const [query, setQuery] = useState("");

  // Graph Execution State
  const [threadId, setThreadId] = useState<string | null>(null);
  const [currentNode, setCurrentNode] = useState("START");
  const [inspectionMode, setInspectionMode] = useState(false);
  const [chunks, setChunks] = useState<string[]>([]);
  const [embeddings, setEmbeddings] = useState<number[][]>([]);
  const [retrievedContext, setRetrievedContext] = useState<Array<{ text: string; score: number }>>([]);
  const [generation, setGeneration] = useState("");
  
  // UI States
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [progress, setProgress] = useState<{ completedSteps: string[]; isGuest: boolean }>({
    completedSteps: [],
    isGuest: true,
  });

  const jwtToken = (session as any)?.jwtToken || "";

  // Fetch student progress analytics
  const fetchProgress = async () => {
    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (jwtToken) {
        headers["Authorization"] = `Bearer ${jwtToken}`;
      }
      const res = await fetch(`${apiBaseUrl}/api/rag/progress`, { headers });
      if (res.ok) {
        const data = await res.json();
        setProgress({
          completedSteps: data.completedSteps || [],
          isGuest: data.isGuest,
        });
      }
    } catch (err) {
      console.error("Failed to load progress metrics:", err);
    }
  };

  useEffect(() => {
    if (session) {
      fetchProgress();
    }
  }, [session, currentNode]);

  // Initiate the pipeline
  const handleInitiate = async () => {
    setIsLoading(true);
    setApiError("");
    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (jwtToken) {
        headers["Authorization"] = `Bearer ${jwtToken}`;
      }

      const res = await fetch(`${apiBaseUrl}/api/rag/initiate`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          documentText,
          query,
          settings: { chunkSize, chunkOverlap, topK },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to initiate RAG pipeline");

      setThreadId(data.threadId);
      updateLocalGraphState(data.state);
    } catch (err: any) {
      setApiError(err.message || "Failed to communicate with API server");
    } finally {
      setIsLoading(false);
    }
  };

  // Step the graph forward
  const handleStep = async () => {
    if (!threadId) return;
    setIsLoading(true);
    setApiError("");
    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (jwtToken) {
        headers["Authorization"] = `Bearer ${jwtToken}`;
      }

      const res = await fetch(`${apiBaseUrl}/api/rag/step`, {
        method: "POST",
        headers,
        body: JSON.stringify({ threadId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to step RAG pipeline");

      updateLocalGraphState(data.state);
    } catch (err: any) {
      setApiError(err.message || "Failed to execute node step");
    } finally {
      setIsLoading(false);
    }
  };

  // Resume the graph with modified parameters
  const handleResume = async () => {
    if (!threadId) return;
    setIsLoading(true);
    setApiError("");
    try {
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (jwtToken) {
        headers["Authorization"] = `Bearer ${jwtToken}`;
      }

      const res = await fetch(`${apiBaseUrl}/api/rag/resume`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          threadId,
          query,
          settings: { chunkSize, chunkOverlap, topK },
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to resume RAG pipeline");

      updateLocalGraphState(data.state);
    } catch (err: any) {
      setApiError(err.message || "Failed to resume pipeline");
    } finally {
      setIsLoading(false);
    }
  };

  // Reset page
  const handleReset = () => {
    setThreadId(null);
    setCurrentNode("START");
    setInspectionMode(false);
    setChunks([]);
    setEmbeddings([]);
    setRetrievedContext([]);
    setGeneration("");
    setApiError("");
  };

  // Helper to sync LangGraph state values with React
  const updateLocalGraphState = (state: any) => {
    if (!state) return;
    setCurrentNode(state.currentNode || "START");
    setInspectionMode(Boolean(state.inspectionMode));
    setChunks(state.chunks || []);
    setEmbeddings(state.embeddings || []);
    setRetrievedContext(state.retrievedContext || []);
    setGeneration(state.generation || "");
    
    // Sync slider variables if changed by backend execution
    if (state.settings) {
      setChunkSize(state.settings.chunkSize);
      setChunkOverlap(state.settings.chunkOverlap);
      setTopK(state.settings.topK);
    }
    if (state.query) {
      setQuery(state.query);
    }
  };

  const isCompleted = currentNode === "GENERATION" && !inspectionMode && generation !== "";

  return (
    <div className="dashboard-grid">
      {/* 1. Left Sidebar - settings and document inputs */}
      <ParamPanel
        chunkSize={chunkSize}
        setChunkSize={setChunkSize}
        chunkOverlap={chunkOverlap}
        setChunkOverlap={setChunkOverlap}
        topK={topK}
        setTopK={setTopK}
        documentText={documentText}
        setDocumentText={setDocumentText}
        query={query}
        setQuery={setQuery}
        onInitiate={handleInitiate}
        onReset={handleReset}
        isLoading={isLoading}
        isStarted={threadId !== null}
      />

      {/* 2. Top Header - session metadata, sign out, progress */}
      <header className="dashboard-header">
        <div>
          <span style={{ fontSize: "12px", color: "var(--text-muted)", display: "block" }}>Interactive Playground</span>
          <span style={{ fontSize: "16px", fontWeight: "600", color: "var(--text-primary)" }}>Educational RAG Graph Sandbox</span>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
          {/* Progress badge */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              background: "rgba(139,92,246,0.06)",
              border: "1px solid rgba(139,92,246,0.15)",
              borderRadius: "20px",
              padding: "4px 12px",
              fontSize: "12px",
            }}
            title="Steps completed in SQLite DB progress tracking"
          >
            <Award size={14} style={{ color: "var(--accent-primary)" }} />
            <span style={{ color: "var(--text-secondary)" }}>
              Steps Logged: <strong>{progress.completedSteps.length}/3</strong>
            </span>
          </div>

          {/* User metadata */}
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <User size={16} style={{ color: "var(--text-secondary)" }} />
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span style={{ fontSize: "12px", color: "var(--text-primary)", fontWeight: "500" }}>
                {session?.user?.name || "Test Student"}
              </span>
              <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>
                {session?.user?.email || "test@example.com"}
              </span>
            </div>
          </div>

          <button onClick={() => signOut({ callbackUrl: "/" })} className="secondary" style={{ padding: "8px 12px" }}>
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* 3. Main Dashboard Content Grid */}
      <main className="dashboard-main">
        {/* API Error alerts */}
        {apiError && (
          <div
            style={{
              background: "rgba(239,68,68,0.1)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "var(--color-error)",
              padding: "12px 16px",
              borderRadius: "var(--radius-md)",
              fontSize: "13px",
              gridColumn: "1",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <Info size={16} style={{ flexShrink: 0 }} />
            <span>{apiError}</span>
          </div>
        )}

        {/* Top: Pipeline Graph visualizer */}
        <GraphVisualizer
          currentNode={currentNode}
          inspectionMode={inspectionMode}
          onStep={handleStep}
          onResume={handleResume}
          isLoading={isLoading}
          isCompleted={isCompleted}
        />

        {/* Bottom Split layout: Left (State raw inspector), Right (Grounded Response Chat) */}
        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "24px", minHeight: "380px" }}>
          {/* Left panel: Educational Inspector (chunks, embeddings list, similarity bar, prompt text) */}
          <Inspector
            chunks={chunks}
            embeddings={embeddings}
            retrievedContext={retrievedContext}
            query={query}
          />

          {/* Right panel: Final RAG Generated Output */}
          <div className="glass-container" style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "16px" }}>
            <h3 style={{ fontSize: "16px", display: "flex", alignItems: "center", gap: "8px", borderBottom: "1px solid var(--border-color)", paddingBottom: "10px" }}>
              <Brain size={16} style={{ color: "var(--accent-primary)" }} />
              Grounded AI Generation
            </h3>

            <div style={{ flexGrow: 1, display: "flex", flexDirection: "column", justifyContent: isCompleted ? "flex-start" : "center", overflowY: "auto" }}>
              {!isCompleted ? (
                <div style={{ textAlign: "center", padding: "40px 20px" }}>
                  <div
                    style={{
                      width: "48px",
                      height: "48px",
                      borderRadius: "50%",
                      background: "rgba(255,255,255,0.02)",
                      border: "1px solid var(--border-color)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      margin: "0 auto 16px auto",
                    }}
                  >
                    <Info size={20} style={{ color: "var(--text-muted)" }} />
                  </div>
                  <h4 style={{ fontSize: "14px", color: "var(--text-primary)" }}>Response Awaiting Execution</h4>
                  <p style={{ fontSize: "12px", color: "var(--text-muted)", marginTop: "6px", lineHeight: "1.5" }}>
                    Step through the Ingestion and Retrieval agents first. The final Generation node uses Gemini 2.5 Flash to synthesize answers.
                  </p>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {/* Generated answer block */}
                  <div
                    style={{
                      background: "rgba(139, 92, 246, 0.03)",
                      border: "1px solid rgba(139, 92, 246, 0.15)",
                      borderRadius: "var(--radius-sm)",
                      padding: "16px",
                      fontSize: "14px",
                      lineHeight: "1.6",
                      color: "var(--text-primary)",
                    }}
                  >
                    {generation}
                  </div>

                  {/* Sources citation checklist */}
                  <div>
                    <h4 style={{ fontSize: "12px", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: "4px", marginBottom: "8px" }}>
                      <CornerDownRight size={12} />
                      Grounded Sources Cited ({retrievedContext.length})
                    </h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {retrievedContext.map((c, i) => (
                        <div
                          key={i}
                          style={{
                            background: "rgba(255,255,255,0.01)",
                            border: "1px solid rgba(255,255,255,0.03)",
                            borderRadius: "4px",
                            padding: "8px 12px",
                            fontSize: "11px",
                            color: "var(--text-secondary)",
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "8px",
                          }}
                        >
                          <CheckCircle2 size={12} style={{ color: "var(--color-success)", marginTop: "2px", flexShrink: 0 }} />
                          <span style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            <strong>Chunk {i + 1}</strong>: {c.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
