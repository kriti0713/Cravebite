import React, { useState } from "react";
import { List, Hash, Target, Code, Search } from "lucide-react";

interface InspectorProps {
  chunks: string[];
  embeddings: number[][];
  retrievedContext: Array<{ text: string; score: number }>;
  query: string;
}

export default function Inspector({ chunks, embeddings, retrievedContext, query }: InspectorProps) {
  const [activeTab, setActiveTab] = useState<"chunks" | "embeddings" | "retrieval" | "prompt">("chunks");

  const tabs = [
    { id: "chunks", label: "Document Chunks", icon: List, count: chunks.length },
    { id: "embeddings", label: "Vector Embeddings", icon: Hash, count: embeddings.length },
    { id: "retrieval", label: "Pinecone Query", icon: Target, count: retrievedContext.length },
    { id: "prompt", label: "Prompt Compiler", icon: Code, count: query ? 1 : 0 },
  ];

  return (
    <div className="glass-container" style={{ padding: "20px", display: "flex", flexDirection: "column", height: "100%", minHeight: "350px" }}>
      {/* Tabs list */}
      <div style={{ display: "flex", borderBottom: "1px solid var(--border-color)", paddingBottom: "10px", gap: "16px" }}>
        {tabs.map((tab) => {
          const TabIcon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="secondary"
              style={{
                background: isActive ? "rgba(255,255,255,0.04)" : "transparent",
                borderColor: isActive ? "var(--accent-primary)" : "transparent",
                color: isActive ? "var(--accent-primary)" : "var(--text-secondary)",
                borderRadius: "var(--radius-sm)",
                padding: "8px 16px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "13px",
              }}
            >
              <TabIcon size={14} />
              {tab.label}
              {tab.count > 0 && (
                <span
                  style={{
                    background: isActive ? "var(--accent-primary)" : "var(--bg-surface-elevated)",
                    color: "white",
                    borderRadius: "10px",
                    padding: "2px 6px",
                    fontSize: "10px",
                    fontWeight: "bold",
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab content area */}
      <div style={{ flexGrow: 1, padding: "20px 0 0 0", overflowY: "auto", maxHeight: "400px" }}>
        {/* CHUNKS TAB */}
        {activeTab === "chunks" && (
          <div>
            {chunks.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Awaiting document chunking. Initiate the pipeline to view.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {chunks.map((chunk, idx) => (
                  <div
                    key={idx}
                    className="glass-card-interactive"
                    style={{
                      borderLeft: `3px solid hsl(${(idx * 60) % 360}, 70%, 60%)`,
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "11px", color: "var(--text-secondary)", fontWeight: "600" }}>
                        CHUNK #{idx + 1}
                      </span>
                      <span style={{ fontSize: "10px", color: "var(--text-muted)" }}>
                        Length: {chunk.length} chars
                      </span>
                    </div>
                    <p style={{ fontSize: "13px", color: "var(--text-primary)", lineHeight: "1.5" }}>{chunk}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* EMBEDDINGS TAB */}
        {activeTab === "embeddings" && (
          <div>
            {embeddings.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Awaiting embedding generation. Initiate the pipeline to view numerical representation matrices.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {embeddings.map((vector, idx) => (
                  <div
                    key={idx}
                    className="glass-card-interactive"
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "11px", color: "var(--text-secondary)", fontWeight: "600" }}>
                        EMBEDDING FOR CHUNK #{idx + 1}
                      </span>
                      <span style={{ fontSize: "10px", color: "var(--accent-secondary)", fontWeight: "bold" }}>
                        {vector.length} Dimensions
                      </span>
                    </div>
                    {/* Visual array grid */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(12, 1fr)",
                        gap: "4px",
                        background: "rgba(0,0,0,0.2)",
                        padding: "10px",
                        borderRadius: "var(--radius-sm)",
                        fontFamily: "monospace",
                        fontSize: "10px",
                        color: "var(--accent-secondary)",
                      }}
                    >
                      {/* Render first 36 elements, truncate rest */}
                      {vector.slice(0, 36).map((num, nIdx) => (
                        <div
                          key={nIdx}
                          style={{
                            background: `rgba(6, 182, 212, ${Math.abs(num) * 1.5})`,
                            padding: "4px 2px",
                            textAlign: "center",
                            border: "1px solid rgba(6,182,212,0.1)",
                            borderRadius: "2px",
                            color: Math.abs(num) > 0.1 ? "#fff" : "var(--text-secondary)",
                          }}
                          title={`Dim ${nIdx}: ${num}`}
                        >
                          {num.toFixed(2)}
                        </div>
                      ))}
                      <div
                        style={{
                          gridColumn: "span 12",
                          textAlign: "center",
                          color: "var(--text-muted)",
                          paddingTop: "6px",
                          borderTop: "1px solid rgba(255,255,255,0.03)",
                          fontSize: "9px",
                        }}
                      >
                        [... truncated remaining {vector.length - 36} dimensions of high-dimensional vector space]
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* RETRIEVAL TAB */}
        {activeTab === "retrieval" && (
          <div>
            {retrievedContext.length === 0 ? (
              <div style={{ color: "var(--text-muted)", fontSize: "13px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <p>Awaiting query execution. Run the Retrieval Node to fetch relevant matches from Pinecone.</p>
                <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-color)", padding: "12px", borderRadius: "var(--radius-sm)", color: "var(--text-secondary)" }}>
                  <strong>How it works:</strong> The query string is converted to a vector embedding, and we perform a similarity search in Pinecone database using <strong>Cosine Similarity</strong> metrics:
                  <div style={{ fontFamily: "monospace", fontSize: "11px", marginTop: "6px", background: "rgba(0,0,0,0.3)", padding: "6px", borderRadius: "4px" }}>
                    Cosine_Similarity(A, B) = (A · B) / (||A|| * ||B||)
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {retrievedContext.map((match, idx) => {
                  const pct = Math.round(match.score * 100);
                  const isTopMatch = idx === 0;
                  
                  return (
                    <div
                      key={idx}
                      className="glass-card-interactive"
                      style={{
                        borderLeft: `3px solid ${isTopMatch ? "var(--accent-secondary)" : "rgba(255,255,255,0.1)"}`,
                        display: "flex",
                        flexDirection: "column",
                        gap: "6px",
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "11px", color: "var(--text-secondary)", fontWeight: "600" }}>
                            MATCH #{idx + 1}
                          </span>
                          {isTopMatch && (
                            <span style={{ fontSize: "9px", background: "var(--accent-secondary)", color: "var(--bg-base)", fontWeight: "bold", padding: "1px 6px", borderRadius: "4px" }}>
                              TOP HIT
                            </span>
                          )}
                        </div>
                        {/* Similarity Score bar */}
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span style={{ fontSize: "11px", color: "var(--accent-secondary)", fontWeight: "bold" }}>
                            Score: {match.score.toFixed(4)} ({pct}%)
                          </span>
                          <div style={{ width: "80px", height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden" }}>
                            <div style={{ width: `${pct}%`, height: "100%", background: "var(--accent-secondary)" }} />
                          </div>
                        </div>
                      </div>
                      <p style={{ fontSize: "13px", color: "var(--text-primary)", lineHeight: "1.5" }}>{match.text}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* PROMPT TAB */}
        {activeTab === "prompt" && (
          <div>
            {!query || retrievedContext.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "13px" }}>Awaiting context retrieval. The compiler constructs a grounded prompt query template combining chunks & question details.</p>
            ) : (
              <div
                style={{
                  background: "rgba(0,0,0,0.3)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-sm)",
                  padding: "16px",
                  fontFamily: "monospace",
                  fontSize: "12px",
                  color: "#a78bfa",
                  whiteSpace: "pre-wrap",
                  lineHeight: "1.5",
                }}
              >
                <span style={{ color: "var(--text-muted)" }}>// System Instruction Prompt Sent to Gemini 2.5 Flash</span>
                {"\n"}
                You are a helpful educational AI assistant. Answer the user's question using ONLY the provided text chunks as context.
                If the context does not contain the answer, say "I cannot find the answer in the provided document chunks."

                {"\n\n"}<span style={{ color: "var(--accent-secondary)" }}>Context Chunks:</span>{"\n"}
                {retrievedContext.map((c, i) => `[Chunk ${i + 1}]:\n${c.text}`).join("\n\n")}

                {"\n\n"}<span style={{ color: "var(--color-warning)" }}>User Question:</span> {query}

                {"\n\n"}<span style={{ color: "var(--text-muted)" }}>Answer:</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
