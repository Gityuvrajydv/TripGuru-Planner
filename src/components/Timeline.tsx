"use client";

import { motion } from "framer-motion";
import { Clock, MapPin, DollarSign } from "lucide-react";

export interface IActivity {
  time: string;
  title: string;
  description: string;
  cost: number;
  location: string;
}

export interface IDay {
  dayNumber: number;
  title: string;
  activities: IActivity[];
}

interface TimelineProps {
  days: IDay[];
}

export default function Timeline({ days }: TimelineProps) {
  if (!days || days.length === 0) {
    return (
      <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
        No itinerary activities to display.
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "3rem", width: "100%" }}>
      {days.map((day, dIdx) => (
        <motion.div
          key={day.dayNumber}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: dIdx * 0.1 }}
          className="glass-card"
          style={{ padding: "2.5rem" }}
        >
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            paddingBottom: "1rem",
            marginBottom: "2rem"
          }}>
            <h2 style={{ fontSize: "1.75rem", display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span style={{
                background: "var(--grad-primary)",
                color: "#fff",
                padding: "0.25rem 0.75rem",
                borderRadius: "8px",
                fontSize: "1.1rem",
                fontWeight: 800
              }}>
                Day {day.dayNumber}
              </span>
              {day.title}
            </h2>
            <span className="badge badge-purple">
              {day.activities.length} activities
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", position: "relative", paddingLeft: "2rem" }}>
            {/* Vertical timeline line */}
            <div style={{
              position: "absolute",
              left: "7px",
              top: "10px",
              bottom: "10px",
              width: "2px",
              background: "linear-gradient(to bottom, #ec4899, #8b5cf6)"
            }} />

            {day.activities.map((activity, aIdx) => (
              <div
                key={aIdx}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  marginBottom: aIdx === day.activities.length - 1 ? 0 : "2rem"
                }}
              >
                {/* Timeline node dot */}
                <div style={{
                  position: "absolute",
                  left: "-29px",
                  top: "6px",
                  width: "16px",
                  height: "16px",
                  borderRadius: "50%",
                  background: "#090514",
                  border: "3px solid #ec4899",
                  boxShadow: "0 0 8px rgba(236, 72, 153, 0.8)",
                  zIndex: 2
                }} />

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
                    <span style={{
                      fontFamily: "var(--font-heading)",
                      fontWeight: 700,
                      color: "#f472b6",
                      fontSize: "0.95rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem"
                    }}>
                      <Clock size={14} />
                      {activity.time}
                    </span>
                    <h3 style={{ fontSize: "1.2rem", fontWeight: 600 }}>{activity.title}</h3>
                  </div>

                  <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
                    {activity.description}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", marginTop: "0.25rem" }}>
                    {activity.location && (
                      <span style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem",
                        color: "var(--text-muted)",
                        fontSize: "0.85rem"
                      }}>
                        <MapPin size={14} style={{ color: "#a855f7" }} />
                        {activity.location}
                      </span>
                    )}
                    <span style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.25rem",
                      color: "var(--text-muted)",
                      fontSize: "0.85rem"
                    }}>
                      <DollarSign size={14} style={{ color: "#10b981" }} />
                      {activity.cost > 0 ? `${activity.cost} USD` : "Free / Included"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
