import React from "react";
import { motion } from "framer-motion";
import { Play, Pause, Database, Brain, Network, FileText, CheckCircle2 } from "lucide-react";

interface GraphVisualizerProps {
  currentNode: string;
  inspectionMode: boolean;
  onStep: () => void;
  onResume: () => void;
  isLoading: boolean;
  isCompleted: boolean;
}

export default function GraphVisualizer({
  currentNode,
  inspectionMode,
  onStep,
  onResume,
  isLoading,
  isCompleted,
}: GraphVisualizerProps) {
  // Map internal graph node IDs to visual states
  const nodes = [
    { id: "START", label: "Start Pipeline", icon: Play, desc: "Awaiting Document Upload" },
    { id: "INGESTION", label: "Ingestion Agent", icon: FileText, desc: "Semantic Chunking & Storage" },
    { id: "RETRIEVAL", label: "Retrieval Agent", icon: Database, desc: "Similarity Query Search" },
    { id: "GENERATION", label: "Generation Agent", icon: Brain, desc: "Gemini 2.5 Flash Synthesis" },
  ];

  const getNodeStatus = (nodeId: string) => {
    if (isCompleted) return "completed";

    // In LangGraph, when we pause AFTER a node, that node is technically completed,
    // and we are waiting to step to the next one.
    const order = ["START", "INGESTION", "RETRIEVAL", "GENERATION"];
    const currentIndex = order.indexOf(currentNode);
    const nodeIndex = order.indexOf(nodeId);

    if (nodeIndex < currentIndex) {
      return "completed";
    }
    if (nodeIndex === currentIndex) {
      if (inspectionMode) {
        return "paused";
      }
      return "active";
    }
    return "pending";
  };

  return (
    <div className="glass-container" style={{ padding: "24px", position: "relative", overflow: "hidden" }}>
      {/* Background glow lines decoration */}
      <div
        style={{
          position: "absolute",
          top: "-50%",
          left: "-50%",
          width: "200%",
          height: "200%",
          background: "radial-gradient(circle, rgba(139,92,246,0.03) 0%, transparent 60%)",
          pointerEvents: "none",
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <div>
          <h2 style={{ fontSize: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
            <Network size={20} style={{ color: "var(--accent-primary)" }} />
            LangGraph Execution Pipeline
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "13px", marginTop: "4px" }}>
            Deterministic Supervisor & Multi-Agent RAG Orchestration
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: "flex", gap: "10px" }}>
          {inspectionMode ? (
            <button
              onClick={onResume}
              disabled={isLoading || isCompleted}
              style={{
                background: "linear-gradient(135deg, var(--accent-secondary), #0891b2)",
                boxShadow: "0 0 10px var(--accent-secondary-glow)",
              }}
            >
              <Play size={16} />
              Resume Pipeline (Resume Graph)
            </button>
          ) : (
            <button onClick={onStep} disabled={isLoading || isCompleted || currentNode === "GENERATION"}>
              {isLoading ? (
                <span className="spinner" style={{ marginRight: "6px" }} />
              ) : (
                <Play size={16} />
              )}
              Step Forward (Execute Node)
            </button>
          )}
        </div>
      </div>

      {/* Nodes Map */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          position: "relative",
          marginTop: "30px",
          padding: "0 20px",
        }}
      >
        {/* Connector line behind nodes */}
        <div
          style={{
            position: "absolute",
            top: "35px",
            left: "50px",
            right: "50px",
            height: "2px",
            background: "rgba(255, 255, 255, 0.05)",
            zIndex: 1,
          }}
        />

        {nodes.map((node, index) => {
          const status = getNodeStatus(node.id);
          const IconComponent = node.icon;
          
          let statusColor = "var(--text-muted)";
          let borderColor = "var(--border-color)";
          let glowStyle = {};
          let scale = 1;

          if (status === "completed") {
            statusColor = "var(--color-success)";
            borderColor = "var(--color-success)";
            glowStyle = { boxShadow: "0 0 12px rgba(16, 185, 129, 0.2)" };
          } else if (status === "active") {
            statusColor = "var(--accent-primary)";
            borderColor = "var(--accent-primary)";
            glowStyle = {
              boxShadow: "0 0 15px var(--accent-primary-glow)",
              animation: "pulseGlow 2s infinite ease-in-out",
            };
            scale = 1.08;
          } else if (status === "paused") {
            statusColor = "var(--color-warning)";
            borderColor = "var(--color-warning)";
            glowStyle = {
              boxShadow: "0 0 15px rgba(245, 158, 11, 0.3)",
            };
            scale = 1.08;
          }

          return (
            <div
              key={node.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                zIndex: 2,
                width: "160px",
              }}
            >
              {/* Node Icon Circle */}
              <motion.div
                animate={{ scale }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                style={{
                  width: "70px",
                  height: "70px",
                  borderRadius: "50%",
                  background: "var(--bg-surface-elevated)",
                  border: `2px solid ${borderColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  ...glowStyle,
                }}
              >
                {status === "completed" ? (
                  <CheckCircle2 size={32} style={{ color: "var(--color-success)" }} />
                ) : (
                  <IconComponent size={28} style={{ color: statusColor }} />
                )}
              </motion.div>

              {/* Node Metadata Labels */}
              <h4 style={{ fontSize: "14px", marginTop: "14px", color: "var(--text-primary)" }}>{node.label}</h4>
              <p style={{ fontSize: "11px", color: "var(--text-secondary)", textAlign: "center", marginTop: "4px" }}>
                {node.desc}
              </p>

              {/* Pause Interrupt indicator */}
              {status === "paused" && (
                <div
                  style={{
                    marginTop: "8px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    background: "rgba(245, 158, 11, 0.1)",
                    border: "1px solid rgba(245, 158, 11, 0.2)",
                    borderRadius: "4px",
                    padding: "2px 8px",
                  }}
                >
                  <Pause size={10} style={{ color: "var(--color-warning)" }} />
                  <span style={{ color: "var(--color-warning)", fontSize: "9px", fontWeight: "600" }}>Paused HITL</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
