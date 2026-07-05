import React from "react";
import { Settings, Sliders, Play, RefreshCw, HelpCircle } from "lucide-react";

interface ParamPanelProps {
  chunkSize: number;
  setChunkSize: (val: number) => void;
  chunkOverlap: number;
  setChunkOverlap: (val: number) => void;
  topK: number;
  setTopK: (val: number) => void;
  documentText: string;
  setDocumentText: (val: string) => void;
  query: string;
  setQuery: (val: string) => void;
  onInitiate: () => void;
  onReset: () => void;
  isLoading: boolean;
  isStarted: boolean;
}

export default function ParamPanel({
  chunkSize,
  setChunkSize,
  chunkOverlap,
  setChunkOverlap,
  topK,
  setTopK,
  documentText,
  setDocumentText,
  query,
  setQuery,
  onInitiate,
  onReset,
  isLoading,
  isStarted,
}: ParamPanelProps) {
  const handlePreloadSample = () => {
    setDocumentText(
      "DeepMind Antigravity AI is a highly advanced agentic developer system built on React, Python, and TypeScript. " +
        "It assists software engineers with context-aware auto-completion, repository indexing, refactoring, and code validation. " +
        "It features built-in verification loops, multi-agent orchestrations, and interactive execution plans to prevent failures. " +
        "To safeguard code quality, Antigravity generates comprehensive unit tests and executes security checks before committing code. " +
        "Users can run Antigravity in sandboxed environments directly inside their IDE."
    );
    setQuery("What security features does Antigravity support?");
  };

  return (
    <div className="dashboard-sidebar">
      {/* Platform Title */}
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
        <div
          style={{
            width: "32px",
            height: "32px",
            background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
            borderRadius: "6px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
          }}
        >
          R
        </div>
        <div>
          <h1 style={{ fontSize: "18px", fontWeight: "800", background: "linear-gradient(to right, #fff, var(--text-secondary))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Learn RAG
          </h1>
          <span style={{ fontSize: "10px", color: "var(--accent-secondary)", fontWeight: "600" }}>STUDENT SANDBOX v1.0</span>
        </div>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid var(--border-color)" }} />

      {/* RAG Settings Panel */}
      <div>
        <h3 style={{ fontSize: "14px", display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px", color: "var(--text-primary)" }}>
          <Sliders size={16} style={{ color: "var(--accent-primary)" }} />
          Hyperparameters
        </h3>

        {/* Chunk Size */}
        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
            <label style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Chunk Size (chars)</label>
            <span style={{ fontSize: "12px", color: "var(--accent-primary)", fontWeight: "bold" }}>{chunkSize}</span>
          </div>
          <input
            type="range"
            min="100"
            max="1500"
            step="50"
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            disabled={isStarted}
            style={{ width: "100%", accentColor: "var(--accent-primary)" }}
          />
        </div>

        {/* Chunk Overlap */}
        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
            <label style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Chunk Overlap</label>
            <span style={{ fontSize: "12px", color: "var(--accent-primary)", fontWeight: "bold" }}>{chunkOverlap}</span>
          </div>
          <input
            type="range"
            min="0"
            max="300"
            step="10"
            value={chunkOverlap}
            onChange={(e) => setChunkOverlap(Number(e.target.value))}
            disabled={isStarted}
            style={{ width: "100%", accentColor: "var(--accent-primary)" }}
          />
        </div>

        {/* Top K */}
        <div style={{ marginBottom: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
            <label style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Retrieval Count (Top K)</label>
            <span style={{ fontSize: "12px", color: "var(--accent-secondary)", fontWeight: "bold" }}>{topK}</span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={topK}
            onChange={(e) => setTopK(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent-secondary)" }}
          />
        </div>
      </div>

      <hr style={{ border: "none", borderTop: "1px solid var(--border-color)" }} />

      {/* Inputs */}
      <div style={{ display: "flex", flexDirection: "column", gap: "16px", flexGrow: 1 }}>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
            <label style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Source Document</label>
            {!isStarted && (
              <span
                onClick={handlePreloadSample}
                style={{ fontSize: "11px", color: "var(--accent-secondary)", cursor: "pointer" }}
              >
                Load Sample
              </span>
            )}
          </div>
          <textarea
            placeholder="Paste source text document here for chunking & retrieval..."
            value={documentText}
            onChange={(e) => setDocumentText(e.target.value)}
            disabled={isStarted}
            style={{ height: "120px", resize: "none", fontSize: "12px" }}
          />
        </div>

        <div>
          <label style={{ fontSize: "12px", color: "var(--text-secondary)", display: "block", marginBottom: "6px" }}>
            User Question
          </label>
          <input
            type="text"
            placeholder="Enter query about the document..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ fontSize: "12px" }}
          />
        </div>

        {/* Action button trigger */}
        {!isStarted ? (
          <button
            onClick={onInitiate}
            disabled={isLoading || !documentText.trim() || !query.trim()}
            style={{ marginTop: "10px", width: "100%" }}
          >
            <Play size={14} />
            Initialize Pipeline
          </button>
        ) : (
          <button onClick={onReset} className="secondary" style={{ marginTop: "10px", width: "100%" }}>
            <RefreshCw size={14} />
            Reset & Build New
          </button>
        )}
      </div>

      <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-color)", borderRadius: "var(--radius-sm)", padding: "12px", fontSize: "11px", color: "var(--text-muted)", display: "flex", gap: "6px" }}>
        <HelpCircle size={14} style={{ flexShrink: 0, color: "var(--accent-secondary)" }} />
        <span>Modify parameters and resume the graph thread mid-execution to learn how parameters change retrieval.</span>
      </div>
    </div>
  );
}
