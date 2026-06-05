import { describe, expect, it } from "vitest";
import { mapExcelRowToLead, parseDate } from "../src/excel.js";

describe("excel mapping", () => {
  it("maps the prospecting spreadsheet shape to a lead", () => {
    const lead = mapExcelRowToLead(
      {
        Negocio: "Más Kinesio",
        Rubro: "kinesiologia",
        Ciudad: "bs as",
        "Teléfono (sin 0, sin 15)": "11 5762-8370",
        "WhatsApp (click para abrir)": "https://api.whatsapp.com/send/?phone=549111557628370",
        "Sitio Web": "https://maskinesio.com/",
        "Estado Web": "Web mala",
        "Script a usar": "Script 1",
        "Fecha Contacto": 46149,
        "Respondió?": "No",
        "Demo Enviada?": "No",
        "Estado Venta": "Contactado",
        Notas: ""
      },
      new Date("2026-05-11T00:00:00Z")
    );

    expect(lead?.nombreNegocio).toBe("Más Kinesio");
    expect(lead?.sector).toBe("salud");
    expect(lead?.estadoLead).toBe("contactado");
    expect(lead?.estadoWeb).toBe("web mala");
    expect(lead?.canal).toBe("whatsapp");
    expect(lead?.valorPotencial).toBe(0);
    expect(lead?.interaccionesSinRespuesta).toBe(1);
  });

  it("parses local day/month dates with the current year", () => {
    expect(parseDate("7/5/", new Date("2026-05-11"))).toBe("2026-05-07");
  });
});
