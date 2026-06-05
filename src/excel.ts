import ExcelJS from "exceljs";
import type { LeadInput, LeadStatus } from "./types.js";
import {
  buildWhatsappUrl,
  defaultNextAction,
  normalizeBoolean,
  normalizeLeadStatus,
  normalizePhone,
  normalizeSector,
  normalizeText,
  normalizeUrl,
  normalizeWebStatus,
  withDefaults
} from "./normalization.js";

export type ExcelRow = Record<string, unknown>;

export async function readProspectsFromExcel(path: string): Promise<LeadInput[]> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(path);
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error("El Excel no contiene hojas.");

  const headerRow = sheet.getRow(4);
  const headers = new Map<number, string>();
  headerRow.eachCell({ includeEmpty: true }, (cell, columnNumber) => {
    const header = cellText(cell).replace(/\s+/g, " ").trim();
    if (header) headers.set(columnNumber, header);
  });

  const rows: ExcelRow[] = [];
  for (let rowNumber = 5; rowNumber <= sheet.rowCount; rowNumber += 1) {
    const worksheetRow = sheet.getRow(rowNumber);
    const row: ExcelRow = {};
    let hasValue = false;
    for (const [columnNumber, header] of headers.entries()) {
      const value = cellRawValue(worksheetRow.getCell(columnNumber));
      if (normalizeText(value)) hasValue = true;
      row[header] = value;
    }
    if (hasValue) rows.push(row);
  }

  return rows
    .map((row) => mapExcelRowToLead(row))
    .filter((lead): lead is LeadInput => Boolean(lead?.nombreNegocio));
}

export function mapExcelRowToLead(row: ExcelRow, now = new Date()): LeadInput | undefined {
  const normalized = normalizeHeaders(row);
  const nombreNegocio = normalizeText(normalized.negocio);
  if (!nombreNegocio) return undefined;

  const estadoLead = normalizeLeadStatus(normalized.estadoVenta);
  const responded = normalizeBoolean(normalized.respondio);
  const contacto = normalizePhone(normalized.telefono);
  const whatsappUrl = buildWhatsappUrl(contacto, normalizeUrl(normalized.whatsapp));
  const sitioWeb = normalizeUrl(normalized.sitioWeb);
  const notes = buildNotes(normalized);
  const lead: LeadInput = {
    nombreNegocio,
    sector: normalizeSector(normalized.rubro),
    contacto,
    canal: "whatsapp",
    estadoLead,
    nivelInteres: inferInterestForImport(estadoLead, responded),
    ultimoContacto: parseDate(normalized.fechaContacto, now),
    proximaAccion: defaultNextAction(estadoLead),
    notas: notes,
    valorPotencial: 0,
    ciudad: normalizeText(normalized.ciudad),
    sitioWeb,
    estadoWeb: normalizeWebStatus(normalized.estadoWeb),
    whatsappUrl,
    totalInteracciones: normalized.fechaContacto ? 1 : 0,
    interaccionesSinRespuesta: responded ? 0 : normalized.fechaContacto ? 1 : 0
  };
  return withDefaults(lead);
}

export function parseDate(value: unknown, now = new Date()): string | undefined {
  if (!value) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return toIsoDate(value);
  if (typeof value === "number" && Number.isFinite(value)) {
    const date = new Date(Date.UTC(1899, 11, 30 + Math.floor(value)));
    return toIsoDate(date);
  }

  const text = normalizeText(value);
  const numeric = Number(text);
  if (Number.isFinite(numeric) && numeric > 20_000) return parseDate(numeric, now);

  const match = text.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?[/-]?$/);
  if (!match) return undefined;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const yearRaw = match[3] ? Number(match[3]) : now.getFullYear();
  const year = yearRaw < 100 ? 2000 + yearRaw : yearRaw;
  return toIsoDate(new Date(Date.UTC(year, month - 1, day)));
}

function inferInterestForImport(status: LeadStatus, responded: boolean): LeadInput["nivelInteres"] {
  if (status === "interesado") return "alto";
  if (responded) return "medio";
  if (status === "contactado" || status === "seguimiento") return "medio";
  return "bajo";
}

function normalizeHeaders(row: ExcelRow): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [rawKey, value] of Object.entries(row)) {
    const key = rawKey
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase();
    if (key === "#") out.numero = value;
    else if (key === "negocio") out.negocio = value;
    else if (key === "rubro") out.rubro = value;
    else if (key === "ciudad") out.ciudad = value;
    else if (key.startsWith("telefono")) out.telefono = value;
    else if (key.startsWith("whatsapp")) out.whatsapp = value;
    else if (key === "sitio web") out.sitioWeb = value;
    else if (key === "estado web") out.estadoWeb = value;
    else if (key === "script a usar") out.script = value;
    else if (key === "fecha contacto") out.fechaContacto = value;
    else if (key === "respondio?") out.respondio = value;
    else if (key === "demo enviada?") out.demoEnviada = value;
    else if (key === "estado venta") out.estadoVenta = value;
    else if (key === "notas") out.notas = value;
  }
  return out;
}

function buildNotes(row: Record<string, unknown>): string {
  const chunks = [
    normalizeText(row.notas),
    normalizeText(row.script) ? `Script: ${normalizeText(row.script)}` : "",
    normalizeText(row.demoEnviada) ? `Demo enviada: ${normalizeText(row.demoEnviada)}` : ""
  ].filter(Boolean);
  return chunks.join("\n");
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function cellText(cell: ExcelJS.Cell): string {
  const value = cell.value;
  if (typeof value === "object" && value && "richText" in value && Array.isArray(value.richText)) {
    return value.richText.map((part) => part.text).join("");
  }
  return cell.text || normalizeText(value);
}

function cellRawValue(cell: ExcelJS.Cell): unknown {
  if (cell.hyperlink) return cell.hyperlink;
  const value = cell.value;
  if (!value || value instanceof Date || typeof value !== "object") return value;
  if ("hyperlink" in value && value.hyperlink) return value.hyperlink;
  if ("result" in value) return value.result;
  if ("text" in value) return value.text;
  if ("richText" in value && Array.isArray(value.richText)) return value.richText.map((part) => part.text).join("");
  return cell.text;
}
