import { build } from "./build.mjs";
import { serve } from "./serve.mjs";

process.env.PORT = process.env.PORT || "4783";

await build();
const server = serve("dist");
const baseUrl = `http://127.0.0.1:${process.env.PORT}`;

try {
  const paths = ["/", "/styles.css", "/main.js", "/__forms.html", "/robots.txt"];
  for (const path of paths) {
    const response = await fetch(`${baseUrl}${path}`);
    if (!response.ok) {
      throw new Error(`${path} returned ${response.status}`);
    }
    const text = await response.text();
    if (!text.length) {
      throw new Error(`${path} returned an empty body`);
    }
  }

  const html = await fetch(baseUrl).then((response) => response.text());
  const required = [
    "Private Patagonia water few anglers will ever touch.",
    "contact@estanciateckalodge.com",
    "name=\"tecka-luxury-inquiry\"",
    "data-netlify=\"true\"",
    "Plan Your Week"
  ];

  for (const fragment of required) {
    if (!html.includes(fragment)) {
      throw new Error(`Missing expected fragment: ${fragment}`);
    }
  }

  if (/wa\.me|api\.whatsapp|dummy|lorem ipsum|Book now/i.test(html)) {
    throw new Error("Found forbidden placeholder or WhatsApp content");
  }

  console.log("Smoke checks passed");
} finally {
  server.close();
}
