"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Terminal, Check, RotateCcw, AlertTriangle, Loader2 } from "lucide-react";
import Timeline, { IDay } from "./Timeline";

interface ThinkingAgentUIProps {
  tripData: {
    origin: string;
    destination: string;
    startDate: string;
    endDate: string;
    budget: number;
    preferences: string;
  };
  onReset: () => void;
}

interface LogEntry {
  timestamp: string;
  agent: string;
  message: string;
}

export default function ThinkingAgentUI({ tripData, onReset }: ThinkingAgentUIProps) {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [status, setStatus] = useState("Initializing travel agent cluster...");
  const [draftRaw, setDraftRaw] = useState<string>("");
  const [draftItinerary, setDraftItinerary] = useState<IDay[]>([]);
  const [threadId, setThreadId] = useState<string>("");
  const [feedback, setFeedback] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const consoleEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Scroll to bottom of terminal whenever logs change
  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // Start the planning process on mount
  useEffect(() => {
    startPlanning();
  }, []);

  const addLog = (agent: string, message: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { timestamp: time, agent, message }]);
  };

  const startPlanning = async () => {
    setIsLoading(true);
    setErrorMsg("");
    setLogs([]);
    setDraftRaw("");
    setDraftItinerary([]);
    
    try {
      const response = await fetch("/api/plan-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(tripData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error ${response.status} - failed to establish agent stream.`);
      }

      await readStream(response);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An error occurred while connecting to travel agents.");
      setIsLoading(false);
    }
  };

  const readStream = async (response: Response) => {
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error("No readable stream reader available on response.");
    }

    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.trim().startsWith("data: ")) {
          try {
            const jsonStr = line.trim().substring(6);
            const data = JSON.parse(jsonStr);

            if (data.type === "status") {
              setStatus(data.message);
            } else if (data.type === "log") {
              addLog(data.agent, data.message);
            } else if (data.type === "draft") {
              setThreadId(data.threadId);
              setDraftRaw(data.draft);
              try {
                const parsed = JSON.parse(data.draft);
                setDraftItinerary(parsed);
              } catch (parseErr) {
                console.error("Draft parsing failed:", parseErr, data.draft);
              }
              setIsLoading(false);
            } else if (data.type === "error") {
              setErrorMsg(data.message);
              setIsLoading(false);
            }
          } catch (e) {
            console.error("Error parsing stream line:", line, e);
          }
        }
      }
    }
  };

  const handleApprove = async () => {
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/plan-trip/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId,
          isApproved: true,
          draft: draftRaw,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to finalize travel plan database persistence.");
      }

      const resData = await response.json();
      if (resData.success) {
        router.push("/dashboard");
      } else {
        throw new Error(resData.error || "Save operation failed.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to finalize and save trip.");
      setIsSubmitting(false);
    }
  };

  const handleRefine = async () => {
    if (!feedback.trim()) return;
    setIsSubmitting(true);
    setIsLoading(true);
    setErrorMsg("");
    setFeedback("");

    addLog("User Reviewer", `Submitted refinement feedback: "${feedback}"`);

    try {
      const response = await fetch("/api/plan-trip/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId,
          isApproved: false,
          draft: draftRaw,
          humanFeedback: feedback,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to submit feedback to LangGraph agent.");
      }

      // Read SSE refinement response
      await readStream(response);
      setIsSubmitting(false);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to refine draft itinerary.");
      setIsLoading(false);
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "2.5rem" }}>
      {/* Dynamic Status / Progress Banner */}
      <div className="glass-card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1.5rem 2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          {isLoading ? (
            <Loader2 className="animate-float" style={{ color: "var(--primary-pink)", animationDuration: "1.5s" }} size={24} />
          ) : (
            <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 10px #10b981" }} />
          )}
          <div>
            <h3 style={{ fontSize: "1.1rem" }}>{status}</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              {isLoading ? "Specialized AI agents are working..." : "Review ready for user input."}
            </p>
          </div>
        </div>
        {errorMsg && (
          <div style={{ color: "#ef4444", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.9rem" }}>
            <AlertTriangle size={18} />
            {errorMsg}
          </div>
        )}
      </div>

      {/* Terminal logs container */}
      <div style={{
        background: "#06030c",
        border: "1px solid var(--border-glow)",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 10px 40px rgba(0, 0, 0, 0.6)"
      }}>
        {/* Terminal Header */}
        <div style={{
          background: "#0f081c",
          borderBottom: "1px solid rgba(236, 72, 153, 0.1)",
          padding: "0.85rem 1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ef4444" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#eab308" }} />
            <div style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#22c55e" }} />
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontFamily: "monospace", marginLeft: "0.5rem" }}>
              trip-planner-cluster-v2.sh
            </span>
          </div>
          <Terminal size={14} style={{ color: "var(--text-muted)" }} />
        </div>

        {/* Terminal Body */}
        <div style={{
          padding: "1.5rem",
          height: "280px",
          overflowY: "auto",
          fontFamily: "monospace",
          fontSize: "0.9rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
          scrollBehavior: "smooth"
        }}>
          {logs.length === 0 && (
            <div style={{ color: "var(--text-muted)", fontStyle: "italic" }}>
              Initializing console session...
            </div>
          )}
          {logs.map((log, idx) => {
            let labelColor = "var(--text-muted)";
            if (log.agent.includes("Hotel")) labelColor = "#ec4899";
            else if (log.agent.includes("Flight")) labelColor = "#3b82f6";
            else if (log.agent.includes("Dining")) labelColor = "#eab308";
            else if (log.agent.includes("Sightseeing")) labelColor = "#a855f7";
            else if (log.agent.includes("Supervisor")) labelColor = "#06b6d4";
            else if (log.agent.includes("Planner")) labelColor = "#10b981";
            else if (log.agent.includes("User")) labelColor = "#f43f5e";

            return (
              <div key={idx} style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", lineHeight: "1.4" }}>
                <span style={{ color: "var(--text-muted)" }}>[{log.timestamp}]</span>
                <span style={{ color: labelColor, fontWeight: 700 }}>{log.agent}:</span>
                <span style={{ color: "var(--text-primary)" }}>{log.message}</span>
              </div>
            );
          })}
          <div ref={consoleEndRef} />
        </div>
      </div>

      {/* Human Review Panel */}
      {!isLoading && draftItinerary.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
          {/* Draft Preview Itinerary */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <h2 style={{ fontSize: "2rem", background: "var(--grad-primary)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Draft Itinerary Review
            </h2>
            <Timeline days={draftItinerary} />
          </div>

          {/* Feedback & Review Form */}
          <div className="glass-card" style={{ display: "flex", flexDirection: "column", gap: "1.5rem", padding: "2.5rem" }}>
            <h3 style={{ fontSize: "1.4rem" }}>Do you approve of this travel plan?</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
              Review the day-by-day activities above. If everything is perfect, click **Approve & Finalize** to save it to your dashboard. Otherwise, type your change requests below (e.g. "Add a vegan dinner to day 2" or "Find a cheaper hotel") and click **Request Revisions**.
            </p>

            <div className="form-group" style={{ marginTop: "1rem" }}>
              <label className="form-label" htmlFor="feedback">Itinerary Refinements</label>
              <textarea
                id="feedback"
                className="form-input"
                rows={3}
                placeholder="E.g. Substitute day 3 morning walk with a guided food tour, or look for budget-friendly hotels..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                style={{ resize: "none", background: "rgba(22, 12, 38, 0.4)", borderRadius: "12px", border: "1px solid var(--border-glow)" }}
                disabled={isSubmitting}
              />
            </div>

            <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
              <button
                className="btn btn-primary"
                onClick={handleApprove}
                disabled={isSubmitting}
                style={{ flex: 1, display: "flex", gap: "0.5rem", alignItems: "center" }}
              >
                {isSubmitting ? (
                  <Loader2 size={16} className="animate-float" style={{ animationDuration: "1s" }} />
                ) : (
                  <Check size={16} />
                )}
                Approve & Save Trip
              </button>

              <button
                className="btn btn-secondary"
                onClick={handleRefine}
                disabled={isSubmitting || !feedback.trim()}
                style={{ flex: 1, display: "flex", gap: "0.5rem", alignItems: "center" }}
              >
                <RotateCcw size={16} />
                Request Revisions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Option to go back if error occurs */}
      {!isLoading && draftItinerary.length === 0 && (
        <div style={{ display: "flex", justifyContent: "center", gap: "1rem" }}>
          <button className="btn btn-secondary" onClick={onReset}>
            Change Parameters
          </button>
          <button className="btn btn-primary" onClick={startPlanning}>
            Retry Research
          </button>
        </div>
      )}
    </div>
  );
}
