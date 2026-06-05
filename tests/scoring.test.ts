import { describe, expect, it } from "vitest";
import { calculatePriorityScore, daysSince, recencyScore } from "../src/scoring.js";

describe("priority scoring", () => {
  it("prioritizes interested high-value recent leads", () => {
    const score = calculatePriorityScore({
      estadoLead: "interesado",
      nivelInteres: "alto",
      valorPotencial: 200000,
      ultimoContacto: new Date().toISOString().slice(0, 10),
      interaccionesSinRespuesta: 0
    });
    expect(score).toBe(100);
  });

  it("penalizes repeated unanswered interactions", () => {
    const clean = calculatePriorityScore({
      estadoLead: "contactado",
      nivelInteres: "medio",
      valorPotencial: 0,
      ultimoContacto: new Date().toISOString().slice(0, 10),
      interaccionesSinRespuesta: 0
    });
    const penalized = calculatePriorityScore({
      estadoLead: "contactado",
      nivelInteres: "medio",
      valorPotencial: 0,
      ultimoContacto: new Date().toISOString().slice(0, 10),
      interaccionesSinRespuesta: 3
    });
    expect(penalized).toBeLessThan(clean);
  });

  it("calculates recency by whole calendar days", () => {
    const now = new Date("2026-05-11T12:00:00");
    expect(daysSince("2026-05-08", now)).toBe(3);
    expect(recencyScore("2026-05-10", now)).toBe(15);
  });
});
