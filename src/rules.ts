import { normalizeInteractionResult } from "./normalization.js";
import { isClosedStatus, lowerInterest } from "./schema.js";
import { calculatePriorityScore, daysSince } from "./scoring.js";
import type { Channel, InteractionResult, LeadInput } from "./types.js";

export function applyInteractionRules(
  current: LeadInput,
  input: { canal: Channel; resultado: InteractionResult | string; fecha: string }
): LeadInput {
  const resultado = normalizeInteractionResult(input.resultado);
  const next: LeadInput = {
    ...current,
    ultimoContacto: input.fecha,
    canal: input.canal,
    totalInteracciones: (current.totalInteracciones || 0) + 1,
    interaccionesSinRespuesta:
      resultado === "sin_respuesta" ? (current.interaccionesSinRespuesta || 0) + 1 : 0
  };

  if (resultado === "positivo") {
    next.estadoLead = "interesado";
    next.nivelInteres = "alto";
    next.proximaAccion = "Preparar propuesta";
  } else if (resultado === "negativo") {
    next.estadoLead = "cerrado perdido";
    next.nivelInteres = "bajo";
    next.proximaAccion = "";
  } else if ((next.interaccionesSinRespuesta || 0) >= 3) {
    next.nivelInteres = lowerInterest(next.nivelInteres || "bajo");
    next.proximaAccion = "Revisar prioridad antes de insistir";
  }

  next.scorePrioridad = calculatePriorityScore(next);
  return next;
}

export function applyScheduledRules(current: LeadInput, now = new Date()): { lead: LeadInput; changed: boolean } {
  const status = current.estadoLead || "nuevo";
  if (isClosedStatus(status)) return { lead: current, changed: false };

  const next: LeadInput = { ...current };
  let changed = false;
  const unanswered = current.interaccionesSinRespuesta || 0;

  if (current.ultimoContacto && unanswered > 0 && daysSince(current.ultimoContacto, now) >= 3 && status !== "seguimiento") {
    next.estadoLead = "seguimiento";
    next.proximaAccion = "Enviar seguimiento";
    changed = true;
  }

  if (unanswered >= 3) {
    const lowered = lowerInterest(current.nivelInteres || "bajo");
    if (lowered !== current.nivelInteres) {
      next.nivelInteres = lowered;
      changed = true;
    }
  }

  const score = calculatePriorityScore(next);
  if (score !== current.scorePrioridad) {
    next.scorePrioridad = score;
    changed = true;
  }

  return { lead: next, changed };
}
