export const SECTORS = ["salud", "educación", "turismo", "estética", "otros"] as const;
export const CHANNELS = ["whatsapp", "llamada", "email", "instagram"] as const;
export const LEAD_STATUSES = [
  "nuevo",
  "contactado",
  "interesado",
  "seguimiento",
  "cerrado ganado",
  "cerrado perdido"
] as const;
export const INTEREST_LEVELS = ["bajo", "medio", "alto"] as const;
export const INTERACTION_TYPES = ["mensaje", "llamada", "respuesta", "email", "nota"] as const;
export const INTERACTION_RESULTS = ["positivo", "sin_respuesta", "negativo", "neutro"] as const;

export type Sector = (typeof SECTORS)[number];
export type Channel = (typeof CHANNELS)[number];
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export type InterestLevel = (typeof INTEREST_LEVELS)[number];
export type InteractionType = (typeof INTERACTION_TYPES)[number];
export type InteractionResult = (typeof INTERACTION_RESULTS)[number];

export type LeadInput = {
  nombreNegocio: string;
  sector?: Sector;
  contacto?: string;
  canal?: Channel;
  estadoLead?: LeadStatus;
  nivelInteres?: InterestLevel;
  ultimoContacto?: string;
  proximaAccion?: string;
  notas?: string;
  valorPotencial?: number;
  ciudad?: string;
  sitioWeb?: string;
  estadoWeb?: "sin web" | "web mala" | "web ok" | "desconocido";
  whatsappUrl?: string;
  totalInteracciones?: number;
  interaccionesSinRespuesta?: number;
  scorePrioridad?: number;
};

export type LeadRecord = Required<Omit<LeadInput, "ultimoContacto" | "sitioWeb" | "whatsappUrl">> & {
  pageId?: string;
  ultimoContacto?: string;
  sitioWeb?: string;
  whatsappUrl?: string;
};

export type InteractionInput = {
  leadPageId: string;
  canal: Channel;
  tipo: InteractionType;
  resultado: InteractionResult;
  resumen: string;
  fecha?: string;
};

export type CrmConfig = {
  leadsDatabaseId: string;
  leadsDataSourceId: string;
  interactionsDatabaseId: string;
  interactionsDataSourceId: string;
};

export type RuntimeEnv = {
  notionApiKey: string;
  notionParentPageId?: string;
  notionApiVersion: string;
};
