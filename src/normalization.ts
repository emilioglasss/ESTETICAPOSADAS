import {
  CHANNELS,
  INTERACTION_RESULTS,
  INTERACTION_TYPES,
  INTEREST_LEVELS,
  LEAD_STATUSES,
  SECTORS,
  type Channel,
  type InteractionResult,
  type InteractionType,
  type InterestLevel,
  type LeadInput,
  type LeadStatus,
  type Sector
} from "./types.js";
import { calculatePriorityScore } from "./scoring.js";

export function normalizeSector(value: unknown): Sector {
  const text = normalizeText(value);
  if (!text) return "otros";
  if (/(salud|medic|clinic|clínic|kinesi|nutri|odont|osteo|psico)/i.test(text)) return "salud";
  if (/(estet|estét|belleza|peluquer|depil|spa|laser|láser)/i.test(text)) return "estética";
  if (/(turis|hotel|hoster|lodge|pesca|viaje|cabaña|cabana)/i.test(text)) return "turismo";
  if (/(educ|academ|idioma|lengua|curso|escuela|institut)/i.test(text)) return "educación";
  return "otros";
}

export function normalizeChannel(value: unknown): Channel {
  return oneOf(normalizeText(value), CHANNELS, "whatsapp");
}

export function normalizeLeadStatus(value: unknown): LeadStatus {
  const text = normalizeText(value);
  if (/ganad/i.test(text)) return "cerrado ganado";
  if (/perdid|rechaz|no va/i.test(text)) return "cerrado perdido";
  if (/interes/i.test(text)) return "interesado";
  if (/seguim|follow/i.test(text)) return "seguimiento";
  if (/contact/i.test(text)) return "contactado";
  return oneOf(text, LEAD_STATUSES, "nuevo");
}

export function normalizeInterest(value: unknown, status: LeadStatus, responded = false): InterestLevel {
  const exact = oneOf(normalizeText(value), INTEREST_LEVELS, undefined);
  if (exact) return exact;
  if (status === "interesado") return "alto";
  if (responded || status === "contactado" || status === "seguimiento") return "medio";
  return "bajo";
}

export function normalizeInteractionType(value: unknown): InteractionType {
  return oneOf(normalizeText(value), INTERACTION_TYPES, "mensaje");
}

export function normalizeInteractionResult(value: unknown): InteractionResult {
  const text = normalizeText(value);
  if (/sin[_\s-]?respuesta|no respond|no contesta/i.test(text)) return "sin_respuesta";
  if (/posit|interes|pidio|pidió|acept/i.test(text)) return "positivo";
  if (/negat|perdid|rechaz|no le interesa/i.test(text)) return "negativo";
  return oneOf(text, INTERACTION_RESULTS, "neutro");
}

export function normalizeWebStatus(value: unknown): LeadInput["estadoWeb"] {
  const text = normalizeText(value);
  if (/sin web|no web|sin sitio/i.test(text)) return "sin web";
  if (/mala|mal|vieja|deficiente/i.test(text)) return "web mala";
  if (/ok|bien|buena/i.test(text)) return "web ok";
  return "desconocido";
}

export function normalizeBoolean(value: unknown): boolean {
  const text = normalizeText(value);
  return /^(si|sí|s|yes|true|1)$/i.test(text);
}

export function normalizePhone(value: unknown): string {
  if (typeof value === "number" && Number.isFinite(value)) return value.toFixed(0);
  return normalizeText(value);
}

export function normalizeUrl(value: unknown): string | undefined {
  const text = normalizeText(value);
  return /^https?:\/\//i.test(text) ? text : undefined;
}

export function buildWhatsappUrl(phone: string, existing?: string): string | undefined {
  if (existing && /^https?:\/\//i.test(existing)) return existing;
  const digits = phone.replace(/\D/g, "");
  if (!digits) return undefined;
  const withCountry = digits.startsWith("54") ? digits : `549${digits}`;
  return `https://wa.me/${withCountry}`;
}

export function withDefaults(input: LeadInput): LeadInput {
  const estadoLead = input.estadoLead || "nuevo";
  const nivelInteres = input.nivelInteres || normalizeInterest(undefined, estadoLead);
  const defaults: LeadInput = {
    nombreNegocio: input.nombreNegocio,
    sector: "otros",
    contacto: "",
    canal: "whatsapp",
    notas: "",
    valorPotencial: 0,
    ciudad: "",
    estadoWeb: "desconocido",
    totalInteracciones: 0,
    interaccionesSinRespuesta: 0
  };
  const normalized: LeadInput = {
    ...defaults,
    ...input,
    estadoLead,
    nivelInteres,
    proximaAccion: input.proximaAccion ?? defaultNextAction(estadoLead)
  };
  normalized.scorePrioridad = calculatePriorityScore(normalized);
  return normalized;
}

export function defaultNextAction(status: LeadStatus): string {
  if (status === "interesado") return "Preparar propuesta";
  if (status === "seguimiento" || status === "contactado") return "Enviar seguimiento";
  if (status === "nuevo") return "Primer contacto";
  return "";
}

export function normalizeText(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "number") return Number.isInteger(value) ? value.toFixed(0) : String(value);
  return String(value).replace(/\s+/g, " ").trim();
}

function oneOf<T extends readonly string[]>(value: string, allowed: T, fallback: T[number]): T[number];
function oneOf<T extends readonly string[]>(value: string, allowed: T, fallback: undefined): T[number] | undefined;
function oneOf<T extends readonly string[]>(value: string, allowed: T, fallback: T[number] | undefined): T[number] | undefined {
  const lower = value.toLocaleLowerCase();
  return (allowed as readonly string[]).find((option) => option.toLocaleLowerCase() === lower) as T[number] | undefined
    ?? fallback;
}
