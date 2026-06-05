import type { LeadInput, LeadStatus } from "./types.js";

export function extractLeadFromPage(page: any): LeadInput & { pageId: string } {
  const properties = page.properties || {};
  return {
    pageId: page.id,
    nombreNegocio: readTitle(properties["Nombre del negocio"]),
    sector: readSelect(properties.Sector) as LeadInput["sector"],
    contacto: readRichText(properties.Contacto),
    canal: readSelect(properties.Canal) as LeadInput["canal"],
    estadoLead: readSelect(properties["Estado del lead"]) as LeadStatus,
    nivelInteres: readSelect(properties["Nivel de interés"]) as LeadInput["nivelInteres"],
    ultimoContacto: readDate(properties["Último contacto"]),
    proximaAccion: readRichText(properties["Próxima acción"]),
    notas: readRichText(properties.Notas),
    valorPotencial: readNumber(properties["Valor potencial"]),
    ciudad: readRichText(properties.Ciudad),
    sitioWeb: readUrl(properties["Sitio web"]),
    estadoWeb: readSelect(properties["Estado web"]) as LeadInput["estadoWeb"],
    whatsappUrl: readUrl(properties["WhatsApp URL"]),
    scorePrioridad: readNumber(properties["Score prioridad"]),
    totalInteracciones: readNumber(properties["Total interacciones"]),
    interaccionesSinRespuesta: readNumber(properties["Interacciones sin respuesta"])
  };
}

export function getFirstDataSourceId(database: any): string {
  const id = database?.data_sources?.[0]?.id || database?.initial_data_source?.id || database?.id;
  if (!id) throw new Error("No se pudo obtener el data_source_id desde la respuesta de Notion.");
  return id;
}

export function readPropertyId(dataSource: any, propertyName: string): string | undefined {
  return dataSource?.properties?.[propertyName]?.id;
}

function readTitle(property: any): string {
  return property?.title?.map((part: any) => part?.plain_text || part?.text?.content || "").join("") || "";
}

function readRichText(property: any): string {
  return property?.rich_text?.map((part: any) => part?.plain_text || part?.text?.content || "").join("") || "";
}

function readSelect(property: any): string | undefined {
  return property?.select?.name;
}

function readDate(property: any): string | undefined {
  return property?.date?.start;
}

function readNumber(property: any): number {
  return typeof property?.number === "number" ? property.number : 0;
}

function readUrl(property: any): string | undefined {
  return property?.url || undefined;
}
