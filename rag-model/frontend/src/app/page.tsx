"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Brain, Play, ArrowRight, Layers, Cpu, ShieldCheck } from "lucide-react";

export default function Home() {
  const { data: session } = useSession();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        padding: "24px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background neon glows */}
      <div
        style={{
          position: "absolute",
          top: "10%",
          left: "15%",
          width: "300px",
          height: "300px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "10%",
          right: "15%",
          width: "350px",
          height: "350px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)",
          filter: "blur(50px)",
          pointerEvents: "none",
        }}
      />

      <div
        className="glass-container"
        style={{
          maxWidth: "700px",
          padding: "60px 40px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "24px",
        }}
      >
        {/* Glowing Logo */}
        <div
          style={{
            width: "64px",
            height: "64px",
            background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))",
            borderRadius: "16px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 20px var(--accent-primary-glow)",
          }}
        >
          <Brain size={36} style={{ color: "white" }} />
        </div>

        <div>
          <h1
            style={{
              fontSize: "40px",
              fontWeight: "800",
              letterSpacing: "-0.03em",
              background: "linear-gradient(to right, #fff, #9ca3af)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Agentic RAG Explorer
          </h1>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "16px",
              marginTop: "12px",
              maxWidth: "500px",
              lineHeight: "1.6",
            }}
          >
            An interactive educational sandbox designed to visualize chunking, vector embeddings, and similarity queries powered by LangGraph & Gemini 2.5 Flash.
          </p>
        </div>

        {/* Feature Highlights Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr",
            gap: "16px",
            width: "100%",
            marginTop: "12px",
          }}
        >
          <div className="glass-card-interactive" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "16px" }}>
            <Layers size={20} style={{ color: "var(--accent-primary)" }} />
            <h4 style={{ fontSize: "13px" }}>Step-by-Step</h4>
            <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Pause and inspect states at each agent node.</p>
          </div>
          <div className="glass-card-interactive" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "16px" }}>
            <Cpu size={20} style={{ color: "var(--accent-secondary)" }} />
            <h4 style={{ fontSize: "13px" }}>Vector Matrix</h4>
            <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Inspect the raw floating-point text embeddings.</p>
          </div>
          <div className="glass-card-interactive" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px", padding: "16px" }}>
            <ShieldCheck size={20} style={{ color: "var(--color-success)" }} />
            <h4 style={{ fontSize: "13px" }}>Grounded Answers</h4>
            <p style={{ fontSize: "11px", color: "var(--text-muted)" }}>Observe retrieval context prompts feed the LLM.</p>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "16px", marginTop: "16px" }}>
          {session ? (
            <Link href="/dashboard" passHref>
              <button style={{ minWidth: "160px" }}>
                Go to Sandbox
                <ArrowRight size={16} />
              </button>
            </Link>
          ) : (
            <>
              <Link href="/login" passHref>
                <button style={{ minWidth: "140px" }}>
                  Sign In
                  <ArrowRight size={16} />
                </button>
              </Link>
              <Link href="/register" passHref>
                <button className="secondary" style={{ minWidth: "140px" }}>
                  Create Account
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
