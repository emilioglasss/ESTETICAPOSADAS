#!/usr/bin/env node
import { homedir } from "node:os";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readFileSync } from "node:fs";
import { CrmService, setupCrm, type LeadIdentifier } from "./crm.js";
import type { Channel, InteractionResult, InteractionType, LeadInput, LeadStatus } from "./types.js";
import {
  normalizeChannel,
  normalizeInterest,
  normalizeInteractionResult,
  normalizeInteractionType,
  normalizeLeadStatus,
  normalizeSector,
  normalizeText,
  normalizeWebStatus
} from "./normalization.js";

const DEFAULT_EXCEL = join(homedir(), "Downloads", "prospección_webs (1).xlsx");

async function main(): Promise<void> {
  const [command = "help", ...rest] = process.argv.slice(2);

  if (command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }

  if (command === "setup") {
    const { values } = parseArgs({
      args: rest,
      options: {
        excel: { type: "string" },
        force: { type: "boolean", default: false },
        "skip-import": { type: "boolean", default: false }
      }
    });
    const result = await setupCrm({
      excelPath: values.excel || DEFAULT_EXCEL,
      force: values.force,
      skipImport: values["skip-import"]
    });
    printJson({
      ok: true,
      imported: result.imported,
      config: result.config,
      warnings: result.viewWarnings
    });
    return;
  }

  const crm = CrmService.fromEnv();

  if (command === "create-lead") {
    const lead = parseLeadInput(rest);
    const page = await crm.createLead(lead);
    printJson({ ok: true, pageId: page.id, url: page.url });
    return;
  }

  if (command === "update-status") {
    const { values } = parseArgs({
      args: rest,
      options: {
        id: { type: "string" },
        name: { type: "string" },
        estado: { type: "string" }
      }
    });
    if (!values.estado) throw new Error("Falta --estado.");
    const page = await crm.updateLeadStatus(parseIdentifier(values), normalizeLeadStatus(values.estado) as LeadStatus);
    printJson({ ok: true, pageId: page.id, url: page.url });
    return;
  }

  if (command === "log-interaction") {
    const { values } = parseArgs({
      args: rest,
      options: {
        id: { type: "string" },
        name: { type: "string" },
        canal: { type: "string", default: "whatsapp" },
        tipo: { type: "string", default: "mensaje" },
        resultado: { type: "string", default: "neutro" },
        resumen: { type: "string" },
        fecha: { type: "string" }
      }
    });
    if (!values.resumen) throw new Error("Falta --resumen.");
    const page = await crm.logInteraction(parseIdentifier(values), {
      canal: normalizeChannel(values.canal) as Channel,
      tipo: normalizeInteractionType(values.tipo) as InteractionType,
      resultado: normalizeInteractionResult(values.resultado) as InteractionResult,
      resumen: values.resumen,
      fecha: values.fecha
    });
    printJson({ ok: true, pageId: page.id, url: page.url });
    return;
  }

  if (command === "priority-leads") {
    const { values } = parseArgs({
      args: rest,
      options: {
        limit: { type: "string", default: "10" },
        json: { type: "boolean", default: false }
      }
    });
    const leads = await crm.getPriorityLeads(Number(values.limit || 10));
    if (values.json) printJson(leads);
    else printLeadTable(leads);
    return;
  }

  if (command === "apply-rules") {
    const result = await crm.applyRules();
    printJson({ ok: true, ...result });
    return;
  }

  throw new Error(`Comando desconocido: ${command}`);
}

function parseLeadInput(args: string[]): LeadInput {
  const { values } = parseArgs({
    args,
    options: {
      json: { type: "string" },
      file: { type: "string" },
      nombre: { type: "string" },
      sector: { type: "string" },
      contacto: { type: "string" },
      canal: { type: "string" },
      estado: { type: "string" },
      interes: { type: "string" },
      "ultimo-contacto": { type: "string" },
      "proxima-accion": { type: "string" },
      notas: { type: "string" },
      valor: { type: "string" },
      ciudad: { type: "string" },
      web: { type: "string" },
      "estado-web": { type: "string" },
      whatsapp: { type: "string" }
    }
  });

  const fromJson = values.json
    ? JSON.parse(values.json)
    : values.file
      ? JSON.parse(readFileSync(values.file, "utf8"))
      : {};

  const estadoLead = values.estado ? normalizeLeadStatus(values.estado) : fromJson.estadoLead;
  const lead: LeadInput = {
    ...fromJson,
    nombreNegocio: values.nombre || fromJson.nombreNegocio,
    sector: values.sector ? normalizeSector(values.sector) : fromJson.sector,
    contacto: values.contacto || fromJson.contacto,
    canal: values.canal ? normalizeChannel(values.canal) : fromJson.canal,
    estadoLead,
    nivelInteres: values.interes ? normalizeInterest(values.interes, estadoLead || "nuevo") : fromJson.nivelInteres,
    ultimoContacto: values["ultimo-contacto"] || fromJson.ultimoContacto,
    proximaAccion: values["proxima-accion"] || fromJson.proximaAccion,
    notas: values.notas || fromJson.notas,
    valorPotencial: values.valor ? Number(values.valor) : fromJson.valorPotencial,
    ciudad: values.ciudad || fromJson.ciudad,
    sitioWeb: values.web || fromJson.sitioWeb,
    estadoWeb: values["estado-web"] ? normalizeWebStatus(values["estado-web"]) : fromJson.estadoWeb,
    whatsappUrl: values.whatsapp || fromJson.whatsappUrl
  };

  lead.nombreNegocio = normalizeText(lead.nombreNegocio);
  if (!lead.nombreNegocio) throw new Error("Falta nombre del negocio. Usa --nombre o --json.");
  return lead;
}

function parseIdentifier(values: { id?: string; name?: string }): LeadIdentifier {
  if (!values.id && !values.name) throw new Error("Indica --id o --name.");
  return { pageId: values.id, name: values.name };
}

function printLeadTable(leads: LeadInput[]): void {
  if (!leads.length) {
    console.log("No hay leads prioritarios.");
    return;
  }
  const rows = leads.map((lead) => ({
    score: lead.scorePrioridad ?? 0,
    negocio: lead.nombreNegocio,
    estado: lead.estadoLead,
    interes: lead.nivelInteres,
    valor: lead.valorPotencial ?? 0,
    ultimo: lead.ultimoContacto ?? ""
  }));
  console.table(rows);
}

function printJson(value: unknown): void {
  console.log(JSON.stringify(value, null, 2));
}

function printHelp(): void {
  console.log(`Mini CRM Notion

Comandos:
  setup [--excel path] [--force] [--skip-import]
  create-lead --nombre "Negocio" [--sector salud] [--contacto tel] [--valor 100000]
  create-lead --json '{"nombreNegocio":"Negocio","sector":"salud"}'
  update-status --id PAGE_ID|--name "Negocio" --estado interesado
  log-interaction --id PAGE_ID|--name "Negocio" --canal whatsapp --tipo mensaje --resultado positivo --resumen "Pidio propuesta"
  priority-leads [--limit 10] [--json]
  apply-rules
`);
}

main().catch((error) => {
  console.error((error as Error).message);
  process.exitCode = 1;
});
