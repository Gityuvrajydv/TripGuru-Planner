"use client";

import { useState } from "react";
import ThinkingAgentUI from "@/components/ThinkingAgentUI";
import { Plane, Calendar, Wallet, Heart, Compass, MapPin } from "lucide-react";

export default function PlanTripPage() {
  const [step, setStep] = useState(1);
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [budget, setBudget] = useState("");
  const [preferences, setPreferences] = useState("");
  const [isPlanning, setIsPlanning] = useState(false);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) setStep((prev) => prev + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin || !destination || !startDate || !endDate || !budget) {
      alert("Please fill in all required fields!");
      return;
    }
    setIsPlanning(true);
  };

  const handleReset = () => {
    setIsPlanning(false);
    setStep(1);
  };

  if (isPlanning) {
    return (
      <div className="container" style={{ padding: "4rem 1.5rem" }}>
        <h1 style={{
          fontSize: "2.5rem",
          marginBottom: "2rem",
          textAlign: "center",
          fontFamily: "var(--font-heading)"
        }}>
          Collaborative Agent Workspace
        </h1>
        <ThinkingAgentUI
          tripData={{
            origin,
            destination,
            startDate,
            endDate,
            budget: Number(budget),
            preferences,
          }}
          onReset={handleReset}
        />
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "4rem 1.5rem", display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ maxWidth: "600px", width: "100%" }}>
        {/* Page title */}
        <div style={{ textAlign: "center", marginBottom: "3rem" }}>
          <h1 style={{
            fontSize: "2.8rem",
            marginBottom: "0.75rem",
            fontFamily: "var(--font-heading)"
          }}>
            Plan Your Travel Vibe
          </h1>
          <p style={{ color: "var(--text-secondary)" }}>
            Let our collaborative travel AI agents design the ultimate customized itinerary.
          </p>
        </div>

        {/* Step Indicator Header */}
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "3rem",
          position: "relative",
          padding: "0 1rem"
        }}>
          {/* Progress bar line */}
          <div style={{
            position: "absolute",
            top: "18px",
            left: "2rem",
            right: "2rem",
            height: "2px",
            background: "rgba(255, 255, 255, 0.1)",
            zIndex: 1
          }} />
          <div style={{
            position: "absolute",
            top: "18px",
            left: "2rem",
            width: `${((step - 1) / 2) * 85}%`,
            height: "2px",
            background: "var(--grad-primary)",
            zIndex: 2,
            transition: "width 0.3s ease"
          }} />

          {/* Dots */}
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                background: s <= step ? "var(--grad-primary)" : "#160c26",
                border: s <= step ? "none" : "1px solid rgba(255, 255, 255, 0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.9rem",
                fontWeight: 700,
                color: "#ffffff",
                zIndex: 3,
                boxShadow: s <= step ? "0 0 12px rgba(236, 72, 153, 0.5)" : "none"
              }}
            >
              {s}
            </div>
          ))}
        </div>

        {/* Wizard Form */}
        <div className="glass-card" style={{ padding: "3rem" }}>
          {step === 1 && (
            <form onSubmit={handleNext} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                <Plane style={{ color: "var(--primary-pink)" }} size={24} />
                <h2 style={{ fontSize: "1.5rem" }}>Where are you heading?</h2>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="origin">Departure Origin</label>
                <div style={{ position: "relative" }}>
                  <MapPin size={18} style={{ position: "absolute", left: "12px", top: "15px", color: "var(--text-muted)" }} />
                  <input
                    id="origin"
                    className="form-input"
                    type="text"
                    required
                    placeholder="E.g. London, United Kingdom (LHR)"
                    value={origin}
                    onChange={(e) => setOrigin(e.target.value)}
                    style={{ paddingLeft: "2.5rem" }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="destination">Destination City</label>
                <div style={{ position: "relative" }}>
                  <Compass size={18} style={{ position: "absolute", left: "12px", top: "15px", color: "var(--text-muted)" }} />
                  <input
                    id="destination"
                    className="form-input"
                    type="text"
                    required
                    placeholder="E.g. Paris, France"
                    value={destination}
                    onChange={(e) => setDestination(e.target.value)}
                    style={{ paddingLeft: "2.5rem" }}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
                Continue
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleNext} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                <Calendar style={{ color: "var(--primary-pink)" }} size={24} />
                <h2 style={{ fontSize: "1.5rem" }}>Dates & Budget</h2>
              </div>

              <div style={{ display: "flex", gap: "1rem" }}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="startDate">Start Date</label>
                  <input
                    id="startDate"
                    className="form-input"
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label" htmlFor="endDate">End Date</label>
                  <input
                    id="endDate"
                    className="form-input"
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="budget">Total Travel Budget (USD)</label>
                <div style={{ position: "relative" }}>
                  <Wallet size={18} style={{ position: "absolute", left: "12px", top: "15px", color: "var(--text-muted)" }} />
                  <input
                    id="budget"
                    className="form-input"
                    type="number"
                    required
                    min="1"
                    placeholder="E.g. 2500"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    style={{ paddingLeft: "2.5rem" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button type="button" className="btn btn-secondary" onClick={handleBack} style={{ flex: 1 }}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Continue
                </button>
              </div>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1rem" }}>
                <Heart style={{ color: "var(--primary-pink)" }} size={24} />
                <h2 style={{ fontSize: "1.5rem" }}>Personal Travel Vibe</h2>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="preferences">Interests & Preferences</label>
                <textarea
                  id="preferences"
                  className="form-input"
                  rows={4}
                  placeholder="E.g. Historical sights, local dining hotspots, museum visits, outdoor nature walks, cozy coffee shops, vegetarian friendly options..."
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  style={{ resize: "none" }}
                />
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button type="button" className="btn btn-secondary" onClick={handleBack} style={{ flex: 1 }}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Assemble AI Agents
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
