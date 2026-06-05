import { describe, expect, it } from "vitest";
import { leadPageProperties, leadsPropertiesSchema, interactionsPropertiesSchema } from "../src/schema.js";

describe("notion payloads", () => {
  it("builds the required Prospeccion schema", () => {
    const schema = leadsPropertiesSchema();
    expect(schema["Nombre del negocio"]).toEqual({ title: {} });
    expect(schema.Sector).toHaveProperty("select");
    expect(schema["Score prioridad"]).toEqual({ number: { format: "number" } });
  });

  it("builds a relation from Interacciones to Prospeccion data source", () => {
    const schema = interactionsPropertiesSchema("lead-ds-id");
    expect(schema.Lead).toEqual({ relation: { data_source_id: "lead-ds-id" } });
  });

  it("omits empty optional properties from page payloads", () => {
    const props = leadPageProperties({
      nombreNegocio: "Demo",
      sector: "salud",
      valorPotencial: 0,
      scorePrioridad: 42
    });
    expect(props["Nombre del negocio"]).toHaveProperty("title");
    expect(props["Valor potencial"]).toEqual({ number: 0 });
    expect(props.Contacto).toBeUndefined();
  });
});
