import { existsSync } from "node:fs";
import { crmConfigExists, getRuntimeEnv, readCrmConfig, writeCrmConfig } from "./config.js";
import { readProspectsFromExcel } from "./excel.js";
import { NotionClient, delay } from "./notionClient.js";
import { extractLeadFromPage, getFirstDataSourceId, readPropertyId } from "./notionMapping.js";
import {
  interactionsPropertiesSchema,
  interactionPageProperties,
  isClosedStatus,
  leadPageProperties,
  leadsPropertiesSchema
} from "./schema.js";
import { calculatePriorityScore } from "./scoring.js";
import type { CrmConfig, InteractionInput, LeadInput, LeadStatus } from "./types.js";
import { normalizeInteractionResult, normalizeInteractionType, withDefaults } from "./normalization.js";
import { applyInteractionRules, applyScheduledRules } from "./rules.js";

export class CrmService {
  constructor(
    private readonly notion: NotionClient,
    private readonly config: CrmConfig
  ) {}

  static fromEnv(): CrmService {
    const env = getRuntimeEnv();
    return new CrmService(new NotionClient(env), readCrmConfig());
  }

  async createLead(input: LeadInput): Promise<any> {
    const lead = withDefaults(input);
    return this.notion.createPage({
      parent: { data_source_id: this.config.leadsDataSourceId },
      properties: leadPageProperties(lead)
    });
  }

  async updateLeadStatus(identifier: LeadIdentifier, status: LeadStatus): Promise<any> {
    const leadPage = await this.resolveLead(identifier);
    const current = extractLeadFromPage(leadPage);
    const next: LeadInput = {
      ...current,
      estadoLead: status,
      proximaAccion: current.proximaAccion || defaultActionForStatus(status)
    };
    next.scorePrioridad = calculatePriorityScore(next);
    return this.notion.updatePage(leadPage.id, {
      properties: leadPageProperties({
        estadoLead: next.estadoLead,
        proximaAccion: next.proximaAccion,
        scorePrioridad: next.scorePrioridad,
        nombreNegocio: next.nombreNegocio
      })
    });
  }

  async logInteraction(identifier: LeadIdentifier, input: Omit<InteractionInput, "leadPageId">): Promise<any> {
    const leadPage = await this.resolveLead(identifier);
    const current = extractLeadFromPage(leadPage);
    const fecha = input.fecha || today();
    const resultado = normalizeInteractionResult(input.resultado);
    const tipo = normalizeInteractionType(input.tipo);
    await this.notion.createPage({
      parent: { data_source_id: this.config.interactionsDataSourceId },
      properties: interactionPageProperties({
        leadPageId: leadPage.id,
        resumen: input.resumen,
        fecha,
        canal: input.canal,
        tipo,
        resultado
      })
    });

    const next = applyInteractionRules(current, { canal: input.canal, resultado, fecha });
    return this.notion.updatePage(leadPage.id, {
      properties: leadPageProperties({
        nombreNegocio: next.nombreNegocio,
        canal: next.canal,
        estadoLead: next.estadoLead,
        nivelInteres: next.nivelInteres,
        ultimoContacto: next.ultimoContacto,
        proximaAccion: next.proximaAccion,
        scorePrioridad: next.scorePrioridad,
        totalInteracciones: next.totalInteracciones,
        interaccionesSinRespuesta: next.interaccionesSinRespuesta
      })
    });
  }

  async getPriorityLeads(limit = 10): Promise<LeadInput[]> {
    const pages = await this.queryAllLeads({
      sorts: [
        { property: "Score prioridad", direction: "descending" },
        { property: "Último contacto", direction: "descending" }
      ],
      page_size: Math.min(Math.max(limit * 2, 10), 100)
    });

    return pages
      .map(extractLeadFromPage)
      .filter((lead) => !isClosedStatus(lead.estadoLead || "nuevo"))
      .map((lead) => ({ ...lead, scorePrioridad: calculatePriorityScore(lead) }))
      .filter((lead) => lead.estadoLead === "interesado" || lead.nivelInteres === "alto" || (lead.scorePrioridad || 0) >= 55)
      .sort((a, b) => (b.scorePrioridad || 0) - (a.scorePrioridad || 0))
      .slice(0, limit);
  }

  async applyRules(now = new Date()): Promise<{ checked: number; updated: number }> {
    const pages = await this.queryAllLeads({ page_size: 100 });
    let updated = 0;

    for (const page of pages) {
      const { lead: next, changed } = applyScheduledRules(extractLeadFromPage(page), now);

      if (changed) {
        await this.notion.updatePage(page.id, {
          properties: leadPageProperties({
            nombreNegocio: next.nombreNegocio,
            estadoLead: next.estadoLead,
            nivelInteres: next.nivelInteres,
            proximaAccion: next.proximaAccion,
            scorePrioridad: next.scorePrioridad
          })
        });
        updated += 1;
        await delay(350);
      }
    }

    return { checked: pages.length, updated };
  }

  async resolveLead(identifier: LeadIdentifier): Promise<any> {
    if (identifier.pageId) return this.notion.retrievePage(identifier.pageId);
    if (!identifier.name) throw new Error("Indica --id o --name para identificar el lead.");
    const result = await this.notion.queryDataSource(this.config.leadsDataSourceId, {
      filter: {
        property: "Nombre del negocio",
        title: { equals: identifier.name }
      },
      page_size: 1
    });
    const page = result.results?.[0];
    if (!page) throw new Error(`No encontre un lead llamado "${identifier.name}".`);
    return page;
  }

  private async queryAllLeads(body: Record<string, unknown>): Promise<any[]> {
    const results: any[] = [];
    let startCursor: string | undefined;
    do {
      const response = await this.notion.queryDataSource(this.config.leadsDataSourceId, {
        ...body,
        start_cursor: startCursor
      });
      results.push(...(response.results || []));
      startCursor = response.has_more ? response.next_cursor : undefined;
    } while (startCursor);
    return results;
  }
}

export type LeadIdentifier = { pageId?: string; name?: string };

export async function setupCrm(options: { excelPath?: string; force?: boolean; skipImport?: boolean }): Promise<{
  config: CrmConfig;
  imported: number;
  viewWarnings: string[];
}> {
  if (crmConfigExists() && !options.force) {
    throw new Error("Ya existe .notion-crm.json. Usa --force si quieres crear otro CRM y sobrescribir los IDs locales.");
  }

  const env = getRuntimeEnv(true);
  const notion = new NotionClient(env);
  const parent = { type: "page_id", page_id: env.notionParentPageId };

  const leadsDb = await notion.createDatabase({
    parent,
    title: [{ type: "text", text: { content: "Prospección" } }],
    is_inline: false,
    initial_data_source: {
      title: [{ type: "text", text: { content: "Prospección" } }],
      properties: leadsPropertiesSchema()
    }
  });
  const leadsDataSourceId = getFirstDataSourceId(leadsDb);

  const interactionsDb = await notion.createDatabase({
    parent,
    title: [{ type: "text", text: { content: "Interacciones" } }],
    is_inline: false,
    initial_data_source: {
      title: [{ type: "text", text: { content: "Interacciones" } }],
      properties: interactionsPropertiesSchema(leadsDataSourceId)
    }
  });

  const config: CrmConfig = {
    leadsDatabaseId: leadsDb.id,
    leadsDataSourceId,
    interactionsDatabaseId: interactionsDb.id,
    interactionsDataSourceId: getFirstDataSourceId(interactionsDb)
  };
  writeCrmConfig(config);

  const viewWarnings = await createViews(notion, config);
  const service = new CrmService(notion, config);
  let imported = 0;

  if (!options.skipImport && options.excelPath) {
    if (!existsSync(options.excelPath)) throw new Error(`No existe el Excel: ${options.excelPath}`);
    const leads = await readProspectsFromExcel(options.excelPath);
    for (const lead of leads) {
      await service.createLead(lead);
      imported += 1;
      await delay(350);
    }
  }

  return { config, imported, viewWarnings };
}

async function createViews(notion: NotionClient, config: CrmConfig): Promise<string[]> {
  const warnings: string[] = [];
  let estadoPropertyId: string | undefined;
  try {
    const dataSource = await notion.retrieveDataSource(config.leadsDataSourceId);
    estadoPropertyId = readPropertyId(dataSource, "Estado del lead");
  } catch (error) {
    warnings.push(`No pude leer propiedades para configurar el tablero Pipeline: ${(error as Error).message}`);
  }

  const views = [
    {
      database_id: config.leadsDatabaseId,
      data_source_id: config.leadsDataSourceId,
      name: "Prioridad",
      type: "table",
      sorts: [
        { property: "Score prioridad", direction: "descending" },
        { property: "Último contacto", direction: "descending" }
      ],
      filter: {
        or: [
          { property: "Estado del lead", select: { equals: "interesado" } },
          { property: "Nivel de interés", select: { equals: "alto" } }
        ]
      }
    },
    {
      database_id: config.leadsDatabaseId,
      data_source_id: config.leadsDataSourceId,
      name: "Pipeline",
      type: "board",
      sorts: [
        { property: "Score prioridad", direction: "descending" },
        { property: "Último contacto", direction: "descending" }
      ],
      ...(estadoPropertyId
        ? {
            configuration: {
              type: "board",
              group_by: {
                type: "select",
                property_id: estadoPropertyId,
                sort: { type: "manual" }
              },
              card_layout: "compact"
            }
          }
        : {})
    }
  ];

  for (const view of views) {
    try {
      await notion.createView(view);
    } catch (error) {
      warnings.push(`No pude crear la vista ${view.name}: ${(error as Error).message}`);
    }
  }

  return warnings;
}

function defaultActionForStatus(status: LeadStatus): string {
  if (status === "interesado") return "Preparar propuesta";
  if (status === "seguimiento") return "Enviar seguimiento";
  if (status === "contactado") return "Esperar respuesta";
  if (status === "nuevo") return "Primer contacto";
  return "";
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}
