import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import type { CrmConfig, RuntimeEnv } from "./types.js";

export const CONFIG_FILE = ".notion-crm.json";
const DEFAULT_NOTION_VERSION = "2026-03-11";

export function loadDotEnv(path = ".env"): void {
  const fullPath = resolve(path);
  if (!existsSync(fullPath)) return;

  const lines = readFileSync(fullPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator === -1) continue;
    const key = trimmed.slice(0, separator).trim();
    let value = trimmed.slice(separator + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

export function getRuntimeEnv(requireParent = false): RuntimeEnv {
  loadDotEnv();
  const notionApiKey = process.env.NOTION_API_KEY;
  if (!notionApiKey) {
    throw new Error("Falta NOTION_API_KEY. Copia .env.example a .env y agrega el token de Notion.");
  }

  const parentRaw = process.env.NOTION_PARENT_PAGE_ID;
  const notionParentPageId = parentRaw ? normalizeNotionId(parentRaw) : undefined;
  if (requireParent && !notionParentPageId) {
    throw new Error("Falta NOTION_PARENT_PAGE_ID. Usa el ID o URL de una pagina compartida con la integracion.");
  }

  return {
    notionApiKey,
    notionParentPageId,
    notionApiVersion: process.env.NOTION_API_VERSION || DEFAULT_NOTION_VERSION
  };
}

export function normalizeNotionId(input: string): string {
  const trimmed = input.trim();
  const compact = trimmed.replace(/-/g, "");
  const matches = compact.match(/[0-9a-fA-F]{32}/g);
  const raw = matches ? matches[matches.length - 1] : compact;
  if (!/^[0-9a-fA-F]{32}$/.test(raw)) return trimmed;
  return `${raw.slice(0, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}-${raw.slice(16, 20)}-${raw.slice(20)}`;
}

export function readCrmConfig(path = CONFIG_FILE): CrmConfig {
  if (!existsSync(path)) {
    throw new Error(`No existe ${path}. Ejecuta primero: npm.cmd run crm -- setup`);
  }
  return JSON.parse(readFileSync(path, "utf8")) as CrmConfig;
}

export function crmConfigExists(path = CONFIG_FILE): boolean {
  return existsSync(path);
}

export function writeCrmConfig(config: CrmConfig, path = CONFIG_FILE): void {
  writeFileSync(path, `${JSON.stringify(config, null, 2)}\n`, "utf8");
}
