import type { Channel, InterestLevel, LeadInput, LeadStatus, Sector } from "./types.js";

type SelectOption = { name: string; color: string };

const sectorOptions: SelectOption[] = [
  { name: "salud", color: "green" },
  { name: "educación", color: "blue" },
  { name: "turismo", color: "purple" },
  { name: "estética", color: "pink" },
  { name: "otros", color: "gray" }
];

const channelOptions: SelectOption[] = [
  { name: "whatsapp", color: "green" },
  { name: "llamada", color: "orange" },
  { name: "email", color: "blue" },
  { name: "instagram", color: "pink" }
];

const leadStatusOptions: SelectOption[] = [
  { name: "nuevo", color: "gray" },
  { name: "contactado", color: "blue" },
  { name: "interesado", color: "green" },
  { name: "seguimiento", color: "yellow" },
  { name: "cerrado ganado", color: "green" },
  { name: "cerrado perdido", color: "red" }
];

const interestOptions: SelectOption[] = [
  { name: "bajo", color: "gray" },
  { name: "medio", color: "yellow" },
  { name: "alto", color: "red" }
];

const webStatusOptions: SelectOption[] = [
  { name: "sin web", color: "gray" },
  { name: "web mala", color: "red" },
  { name: "web ok", color: "green" },
  { name: "desconocido", color: "default" }
];

export function leadsPropertiesSchema(): Record<string, unknown> {
  return {
    "Nombre del negocio": { title: {} },
    Sector: { select: { options: sectorOptions } },
    Contacto: { rich_text: {} },
    Canal: { select: { options: channelOptions } },
    "Estado del lead": { select: { options: leadStatusOptions } },
    "Nivel de interés": { select: { options: interestOptions } },
    "Último contacto": { date: {} },
    "Próxima acción": { rich_text: {} },
    Notas: { rich_text: {} },
    "Valor potencial": { number: { format: "number" } },
    Ciudad: { rich_text: {} },
    "Sitio web": { url: {} },
    "Estado web": { select: { options: webStatusOptions } },
    "WhatsApp URL": { url: {} },
    "Score prioridad": { number: { format: "number" } },
    "Total interacciones": { number: { format: "number" } },
    "Interacciones sin respuesta": { number: { format: "number" } }
  };
}

export function interactionsPropertiesSchema(leadsDataSourceId: string): Record<string, unknown> {
  return {
    Resumen: { title: {} },
    Lead: { relation: { data_source_id: leadsDataSourceId } },
    Fecha: { date: {} },
    Canal: { select: { options: channelOptions } },
    Tipo: {
      select: {
        options: [
          { name: "mensaje", color: "blue" },
          { name: "llamada", color: "orange" },
          { name: "respuesta", color: "green" },
          { name: "email", color: "purple" },
          { name: "nota", color: "gray" }
        ]
      }
    },
    Resultado: {
      select: {
        options: [
          { name: "positivo", color: "green" },
          { name: "sin_respuesta", color: "yellow" },
          { name: "negativo", color: "red" },
          { name: "neutro", color: "gray" }
        ]
      }
    }
  };
}

export function leadPageProperties(lead: LeadInput): Record<string, unknown> {
  return pruneEmptyProperties({
    "Nombre del negocio": titleValue(lead.nombreNegocio),
    Sector: selectValue(lead.sector),
    Contacto: richTextValue(lead.contacto),
    Canal: selectValue(lead.canal),
    "Estado del lead": selectValue(lead.estadoLead),
    "Nivel de interés": selectValue(lead.nivelInteres),
    "Último contacto": dateValue(lead.ultimoContacto),
    "Próxima acción": richTextValue(lead.proximaAccion),
    Notas: richTextValue(lead.notas),
    "Valor potencial": numberValue(lead.valorPotencial),
    Ciudad: richTextValue(lead.ciudad),
    "Sitio web": urlValue(lead.sitioWeb),
    "Estado web": selectValue(lead.estadoWeb),
    "WhatsApp URL": urlValue(lead.whatsappUrl),
    "Score prioridad": numberValue(lead.scorePrioridad),
    "Total interacciones": numberValue(lead.totalInteracciones),
    "Interacciones sin respuesta": numberValue(lead.interaccionesSinRespuesta)
  });
}

export function interactionPageProperties(input: {
  leadPageId: string;
  resumen: string;
  fecha: string;
  canal: Channel;
  tipo: string;
  resultado: string;
}): Record<string, unknown> {
  return {
    Resumen: titleValue(input.resumen),
    Lead: { relation: [{ id: input.leadPageId }] },
    Fecha: dateValue(input.fecha),
    Canal: selectValue(input.canal),
    Tipo: selectValue(input.tipo),
    Resultado: selectValue(input.resultado)
  };
}

export function titleValue(content: string): unknown {
  return { title: [{ type: "text", text: { content: content || "Sin nombre" } }] };
}

export function richTextValue(content?: string): unknown {
  if (!content) return undefined;
  return { rich_text: [{ type: "text", text: { content } }] };
}

export function selectValue(value?: string): unknown {
  if (!value) return undefined;
  return { select: { name: value } };
}

export function dateValue(value?: string): unknown {
  if (!value) return undefined;
  return { date: { start: value } };
}

export function numberValue(value?: number): unknown {
  if (value === undefined || Number.isNaN(value)) return undefined;
  return { number: value };
}

export function urlValue(value?: string): unknown {
  if (!value || !/^https?:\/\//i.test(value)) return undefined;
  return { url: value };
}

export function pruneEmptyProperties(properties: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(properties).filter(([, value]) => value !== undefined));
}

export function lowerInterest(level: InterestLevel): InterestLevel {
  if (level === "alto") return "medio";
  if (level === "medio") return "bajo";
  return "bajo";
}

export function isClosedStatus(status: LeadStatus): boolean {
  return status === "cerrado ganado" || status === "cerrado perdido";
}

export function isValidLeadSelects(lead: LeadInput): lead is LeadInput & {
  sector?: Sector;
  canal?: Channel;
  estadoLead?: LeadStatus;
  nivelInteres?: InterestLevel;
} {
  return Boolean(lead.nombreNegocio);
}
