import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "TripGuru | AI-Powered Collaborative Travel Planner",
  description: "Create premium, structured travel itineraries in seconds using a team of parallel AI agents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <header style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(9, 5, 20, 0.75)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(236, 72, 153, 0.15)",
          padding: "1.2rem 2rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "2.5rem" }}>
            <Link href="/" style={{
              fontSize: "1.6rem",
              fontWeight: 800,
              fontFamily: "var(--font-heading)",
              background: "var(--grad-primary)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              letterSpacing: "-0.03em"
            }}>
              TripGuru
            </Link>
            <nav style={{ display: "flex", gap: "1.5rem" }}>
              <Link href="/plan-trip" style={{
                color: "var(--text-secondary)",
                fontSize: "0.95rem",
                fontWeight: 500
              }}>
                Plan Trip
              </Link>
              <Link href="/dashboard" style={{
                color: "var(--text-secondary)",
                fontSize: "0.95rem",
                fontWeight: 500
              }}>
                Dashboard
              </Link>
            </nav>
          </div>
          <div>
            <Link href="/plan-trip" className="btn btn-primary" style={{ padding: "0.5rem 1.2rem", fontSize: "0.85rem" }}>
              Start Planning
            </Link>
          </div>
        </header>
        <main style={{ minHeight: "calc(100vh - 75px)", display: "flex", flexDirection: "column" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
