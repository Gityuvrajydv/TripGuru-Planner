import Link from "next/link";

export default function Home() {
  return (
    <div style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "4rem 2rem",
      textAlign: "center",
      position: "relative"
    }}>
      <div style={{ maxWidth: "800px", zIndex: 10, margin: "2rem auto" }}>
        <div style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.5rem",
          background: "rgba(236, 72, 153, 0.1)",
          border: "1px solid rgba(236, 72, 153, 0.2)",
          padding: "0.5rem 1.2rem",
          borderRadius: "30px",
          color: "#f472b6",
          fontSize: "0.85rem",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: "2.5rem"
        }}>
          ✨ Collaborative Agent AI Travel Planner
        </div>

        <h1 style={{
          fontSize: "4.2rem",
          lineHeight: "1.1",
          marginBottom: "1.8rem",
          fontFamily: "var(--font-heading)"
        }}>
          Plan Your Next Adventure <br />
          <span style={{
            background: "var(--grad-primary)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent"
          }}>
            with Multi-Agent AI
          </span>
        </h1>

        <p style={{
          fontSize: "1.25rem",
          color: "var(--text-secondary)",
          marginBottom: "3.5rem",
          lineHeight: 1.6,
          maxWidth: "600px",
          margin: "0 auto 3.5rem auto"
        }}>
          TripGuru deploys a team of specialized AI agents working in parallel to research flights, hotels, dining, and attractions—tailoring a complete custom itinerary in seconds.
        </p>

        <div style={{
          display: "flex",
          gap: "1.2rem",
          justifyContent: "center"
        }}>
          <Link href="/plan-trip" className="btn btn-primary btn-lg">
            Start Planning Now
          </Link>
          <Link href="/dashboard" className="btn btn-secondary btn-lg">
            View Saved Trips
          </Link>
        </div>
      </div>

      {/* Decorative Grid Features */}
      <div className="container" style={{ marginTop: "6rem", zIndex: 10 }}>
        <div className="grid-responsive">
          <div className="glass-card" style={{ textAlign: "left" }}>
            <div style={{
              width: "48px",
              height: "48px",
              background: "rgba(139, 92, 246, 0.15)",
              border: "1px solid rgba(139, 92, 246, 0.25)",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              marginBottom: "1.5rem"
            }}>
              🏨
            </div>
            <h3 style={{ marginBottom: "0.75rem" }}>Specialized Agents</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Dedicated AI specialists research hotels, flights, dining options, and sightseeing spots independently.
            </p>
          </div>

          <div className="glass-card" style={{ textAlign: "left" }}>
            <div style={{
              width: "48px",
              height: "48px",
              background: "rgba(236, 72, 153, 0.15)",
              border: "1px solid rgba(236, 72, 153, 0.25)",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              marginBottom: "1.5rem"
            }}>
              ⚡
            </div>
            <h3 style={{ marginBottom: "0.75rem" }}>Parallel Execution</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Agents execute research concurrently, maximizing speed and retrieving details in parallel.
            </p>
          </div>

          <div className="glass-card" style={{ textAlign: "left" }}>
            <div style={{
              width: "48px",
              height: "48px",
              background: "rgba(236, 72, 153, 0.15)",
              border: "1px solid rgba(236, 72, 153, 0.25)",
              borderRadius: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem",
              marginBottom: "1.5rem"
            }}>
              👥
            </div>
            <h3 style={{ marginBottom: "0.75rem" }}>Human In The Loop</h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-muted)" }}>
              Review the initial draft, request adjustments directly, and finalize the perfect plan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
