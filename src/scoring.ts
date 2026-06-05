import type { InterestLevel, LeadInput, LeadStatus } from "./types.js";

const interestWeights: Record<InterestLevel, number> = {
  bajo: 10,
  medio: 35,
  alto: 60
};

const statusWeights: Record<LeadStatus, number> = {
  nuevo: 0,
  contactado: 10,
  interesado: 25,
  seguimiento: 5,
  "cerrado ganado": 0,
  "cerrado perdido": -30
};

export function calculatePriorityScore(lead: Pick<
  LeadInput,
  "nivelInteres" | "estadoLead" | "valorPotencial" | "ultimoContacto" | "interaccionesSinRespuesta"
>): number {
  const interest = interestWeights[lead.nivelInteres || "bajo"];
  const status = statusWeights[lead.estadoLead || "nuevo"];
  const value = Math.min(30, Math.max(0, (lead.valorPotencial || 0) / 10000));
  const recency = recencyScore(lead.ultimoContacto);
  const unanswered = lead.interaccionesSinRespuesta || 0;
  const penalty = unanswered >= 3 ? 20 + unanswered * 4 : unanswered * 4;
  return clamp(Math.round(interest + status + value + recency - penalty), 0, 100);
}

export function recencyScore(date?: string, now = new Date()): number {
  if (!date) return 0;
  const days = daysSince(date, now);
  if (!Number.isFinite(days)) return 0;
  if (days <= 2) return 15;
  if (days <= 7) return 8;
  if (days <= 14) return 3;
  return 0;
}

export function daysSince(date: string, now = new Date()): number {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return Number.POSITIVE_INFINITY;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const day = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  return Math.floor((today.getTime() - day.getTime()) / 86_400_000);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
