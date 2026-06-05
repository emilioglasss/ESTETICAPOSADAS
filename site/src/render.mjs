import { contact, media } from "./content.mjs";
import { editorial, faqSection, footer, gallerySection, header, hero, inquiry, intro, trustBar } from "./components.mjs";

const title = "Estancia Tecka Lodge | Private Patagonia Fly Fishing";
const description = "A cinematic luxury pitch for Estancia Tecka Lodge, a private Patagonia fly fishing experience near Esquel, Chubut.";
const canonical = "https://estanciateckalodge.com/";

const schema = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: "Estancia Tecka Lodge",
  description,
  url: canonical,
  email: contact.email,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Tecka",
    addressRegion: "Chubut",
    addressCountry: "AR"
  },
  amenityFeature: [
    { "@type": "LocationFeatureSpecification", name: "Private trout water", value: true },
    { "@type": "LocationFeatureSpecification", name: "Guided fly fishing", value: true },
    { "@type": "LocationFeatureSpecification", name: "Luxury lodge accommodation", value: true }
  ]
};

export function renderPage() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${canonical}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${media.hero}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="theme-color" content="#0d110d">
    <link rel="icon" href="https://estanciateckalodge.com/wp-content/uploads/2018/10/TeckaLodge_Icon2-150x150.png">
    <link rel="stylesheet" href="/styles.css">
    <script type="application/ld+json">${JSON.stringify(schema)}</script>
  </head>
  <body>
    ${header()}
    <main>
      ${hero()}
      ${intro()}
      ${trustBar()}
      ${editorial({
        id: "water",
        kicker: "Private water",
        title: "Ninety-six miles where the day belongs to your cast.",
        copy: "The Corcovado, the Tecka, spring creeks, and hidden lakes move through the ranch with a kind of privacy that cannot be manufactured. This is the value: water that feels held back from the world.",
        imageSrc: media.river,
        alt: "Clear private river water at Estancia Tecka",
        cta: "Request Availability",
        stats: ["Brown, rainbow, and brook trout", "Drift boat and walk-and-wade days", "Rivers, spring creeks, and lakes"]
      })}
      ${editorial({
        id: "lodge",
        kicker: "After the water",
        title: "Rugged Patagonia outside. Firelight, wine, and calm inside.",
        copy: "The lodge experience should never compete with the landscape. It should receive you from it: generous rooms, warm hospitality, ranch-grown atmosphere, and the quiet luxury of being far from everything ordinary.",
        imageSrc: media.lodgeInterior,
        alt: "Warm accommodation at Estancia Tecka Lodge",
        cta: "Begin Your Patagonia Week",
        reverse: true,
        stats: ["Headquarters Lodge and Caridad", "Intimate guest capacity", "Private chef hospitality"]
      })}
      ${editorial({
        id: "season",
        kicker: "Limited season",
        title: "A short window. A long memory.",
        copy: "Patagonia does not perform on command. The season opens, the water changes, the light shifts, and the best weeks are shaped around timing, group size, and the kind of fishing that matters most to you.",
        imageSrc: media.fishingAction,
        alt: "Fly angler on Estancia Tecka private water",
        cta: "Plan Your Week",
        stats: ["November-April season", "Transfer from Esquel", "Weekly expedition rhythm"]
      })}
      ${gallerySection()}
      ${faqSection()}
      ${inquiry()}
    </main>
    ${footer()}
    <script src="/main.js" defer></script>
  </body>
</html>`;
}
