"use client";

import { useState } from "react";
import Timeline, { IDay } from "@/components/Timeline";
import { Calendar, Wallet, FileText, ArrowLeft, MapPin, Compass } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface SerializedTrip {
  id: string;
  userId: string;
  destination: string;
  budget: number;
  currency: string;
  startDate: string;
  endDate: string;
  preferences: string;
  itinerary: string;
  status: string;
  totalEstimatedCost: number;
  createdAt: string;
  updatedAt: string;
}

interface DashboardClientProps {
  trips: SerializedTrip[];
}

export default function DashboardClient({ trips }: DashboardClientProps) {
  const [selectedTrip, setSelectedTrip] = useState<SerializedTrip | null>(null);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (selectedTrip) {
    let parsedDays: IDay[] = [];
    try {
      parsedDays = JSON.parse(selectedTrip.itinerary);
    } catch (e) {
      console.error("Failed to parse itinerary for trip", selectedTrip.id, e);
    }

    return (
      <div className="container" style={{ padding: "4rem 1.5rem" }}>
        <button
          className="btn btn-secondary"
          onClick={() => setSelectedTrip(null)}
          style={{ display: "inline-flex", gap: "0.5rem", alignItems: "center", marginBottom: "2rem" }}
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </button>

        <div style={{ marginBottom: "3rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--primary-pink)", fontWeight: 600, textTransform: "uppercase", fontSize: "0.85rem", letterSpacing: "0.05em" }}>
            <MapPin size={14} />
            Finalized Trip Plan
          </div>
          <h1 style={{ fontSize: "3rem", margin: "0.5rem 0", fontFamily: "var(--font-heading)" }}>
            {selectedTrip.destination} Itinerary
          </h1>
          
          <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem", marginTop: "1rem", color: "var(--text-secondary)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Calendar size={16} style={{ color: "var(--primary-purple)" }} />
              {formatDate(selectedTrip.startDate)} - {formatDate(selectedTrip.endDate)}
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Wallet size={16} style={{ color: "#10b981" }} />
              Budget: ${selectedTrip.budget}
            </span>
          </div>

          {selectedTrip.preferences && (
            <div style={{
              background: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              padding: "1rem 1.5rem",
              borderRadius: "12px",
              marginTop: "1.5rem"
            }}>
              <strong style={{ fontSize: "0.9rem", color: "var(--text-muted)", textTransform: "uppercase" }}>Preferences Considered:</strong>
              <p style={{ marginTop: "0.25rem", fontSize: "0.95rem" }}>{selectedTrip.preferences}</p>
            </div>
          )}
        </div>

        <Timeline days={parsedDays} />
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "4rem 1.5rem" }}>
      {/* Header section */}
      <div style={{ marginBottom: "4rem" }}>
        <h1 style={{ fontSize: "3rem", marginBottom: "0.5rem", fontFamily: "var(--font-heading)" }}>
          Your Saved Adventures
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Browse and view the high-fidelity itineraries developed by your travel planning AI agent clusters.
        </p>
      </div>

      {trips.length === 0 ? (
        <div className="glass-card" style={{ padding: "4rem", textAlign: "center" }}>
          <Compass size={48} className="animate-float" style={{ color: "var(--primary-pink)", animationDuration: "3s", margin: "0 auto 1.5rem auto" }} />
          <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>No Trips Planned Yet</h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
            You haven't generated or finalized any travel plans. Let's create your first adventure!
          </p>
          <a href="/plan-trip" className="btn btn-primary">
            Plan a New Trip
          </a>
        </div>
      ) : (
        <div className="grid-responsive">
          {trips.map((trip, idx) => (
            <motion.div
              key={trip.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="glass-card"
              style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}
            >
              <div>
                <h3 style={{ fontSize: "1.4rem", marginBottom: "1rem" }}>{trip.destination}</h3>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "2rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                    <Calendar size={14} style={{ color: "var(--primary-purple)" }} />
                    {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                    <Wallet size={14} style={{ color: "#10b981" }} />
                    Allocated: ${trip.budget}
                  </div>
                </div>
              </div>

              <button
                className="btn btn-secondary"
                onClick={() => setSelectedTrip(trip)}
                style={{ width: "100%", display: "flex", gap: "0.5rem", alignItems: "center", justifyContent: "center" }}
              >
                <FileText size={16} />
                Open Timeline
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
