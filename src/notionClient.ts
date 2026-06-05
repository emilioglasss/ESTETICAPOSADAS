import type { RuntimeEnv } from "./types.js";

export class NotionClient {
  private readonly baseUrl = "https://api.notion.com/v1";

  constructor(private readonly env: RuntimeEnv) {}

  createDatabase(body: Record<string, unknown>): Promise<any> {
    return this.request("POST", "/databases", body);
  }

  retrieveDatabase(databaseId: string): Promise<any> {
    return this.request("GET", `/databases/${databaseId}`);
  }

  retrieveDataSource(dataSourceId: string): Promise<any> {
    return this.request("GET", `/data_sources/${dataSourceId}`);
  }

  createPage(body: Record<string, unknown>): Promise<any> {
    return this.request("POST", "/pages", body);
  }

  retrievePage(pageId: string): Promise<any> {
    return this.request("GET", `/pages/${pageId}`);
  }

  updatePage(pageId: string, body: Record<string, unknown>): Promise<any> {
    return this.request("PATCH", `/pages/${pageId}`, body);
  }

  queryDataSource(dataSourceId: string, body: Record<string, unknown>): Promise<any> {
    return this.request("POST", `/data_sources/${dataSourceId}/query`, body);
  }

  createView(body: Record<string, unknown>): Promise<any> {
    return this.request("POST", "/views", body);
  }

  private async request(method: string, path: string, body?: Record<string, unknown>, attempt = 0): Promise<any> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${this.env.notionApiKey}`,
        "Notion-Version": this.env.notionApiVersion,
        "Content-Type": "application/json"
      },
      body: body ? JSON.stringify(body) : undefined
    });

    if (response.status === 429 && attempt < 4) {
      const retryAfter = Number(response.headers.get("retry-after") || "1");
      await delay(Math.max(1, retryAfter) * 1000);
      return this.request(method, path, body, attempt + 1);
    }

    if (response.status >= 500 && attempt < 3) {
      await delay(500 * (attempt + 1));
      return this.request(method, path, body, attempt + 1);
    }

    const text = await response.text();
    const payload = text ? JSON.parse(text) : {};
    if (!response.ok) {
      const message = payload?.message ? `: ${payload.message}` : "";
      throw new Error(`Notion API ${method} ${path} fallo con ${response.status}${message}`);
    }
    return payload;
  }
}

export async function delay(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}
