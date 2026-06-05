import { describe, expect, it } from "vitest";
import { applyInteractionRules, applyScheduledRules } from "../src/rules.js";

describe("automation rules", () => {
  it("moves positive responses to interested with high interest", () => {
    const lead = applyInteractionRules(
      {
        nombreNegocio: "Clinica Demo",
        estadoLead: "contactado",
        nivelInteres: "medio",
        valorPotencial: 100000,
        interaccionesSinRespuesta: 2,
        totalInteracciones: 2
      },
      { canal: "whatsapp", resultado: "positivo", fecha: "2026-05-11" }
    );

    expect(lead.estadoLead).toBe("interesado");
    expect(lead.nivelInteres).toBe("alto");
    expect(lead.interaccionesSinRespuesta).toBe(0);
  });

  it("lowers priority after three unanswered interactions", () => {
    const lead = applyInteractionRules(
      {
        nombreNegocio: "Academia Demo",
        estadoLead: "contactado",
        nivelInteres: "alto",
        totalInteracciones: 2,
        interaccionesSinRespuesta: 2
      },
      { canal: "whatsapp", resultado: "sin_respuesta", fecha: "2026-05-11" }
    );

    expect(lead.nivelInteres).toBe("medio");
    expect(lead.interaccionesSinRespuesta).toBe(3);
    expect(lead.proximaAccion).toBe("Revisar prioridad antes de insistir");
  });

  it("marks stale unanswered leads as follow-up", () => {
    const result = applyScheduledRules(
      {
        nombreNegocio: "Hotel Demo",
        estadoLead: "contactado",
        nivelInteres: "medio",
        ultimoContacto: "2026-05-08",
        interaccionesSinRespuesta: 1,
        scorePrioridad: 80
      },
      new Date("2026-05-11T12:00:00")
    );

    expect(result.changed).toBe(true);
    expect(result.lead.estadoLead).toBe("seguimiento");
    expect(result.lead.proximaAccion).toBe("Enviar seguimiento");
  });
});
