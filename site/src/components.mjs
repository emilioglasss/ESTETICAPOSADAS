import { contact, facts, faqs, gallery, media, testimonials } from "./content.mjs";

const isNetlify = process.env.NETLIFY === "true";

function image(src, width = 1400, height = 980) {
  if (!isNetlify) return src;
  const params = new URLSearchParams({
    url: src,
    w: String(width),
    h: String(height),
    fit: "cover",
    q: "78"
  });
  return `/.netlify/images?${params.toString()}`;
}

function mediaImage({ src, alt = "", width = 1400, height = 980, className = "", priority = false }) {
  return `<img src="${image(src, width, height)}" alt="${alt}" class="${className}" width="${width}" height="${height}" loading="${priority ? "eager" : "lazy"}" decoding="${priority ? "sync" : "async"}">`;
}

export function header() {
  return `
    <header class="site-header" data-reveal>
      <a class="brand" href="#top" aria-label="Estancia Tecka Lodge home">
        <img src="${media.logo}" alt="" width="38" height="38">
        <span>Estancia Tecka Lodge</span>
      </a>
      <nav class="nav" aria-label="Primary navigation">
        <a href="#water">Water</a>
        <a href="#lodge">Lodge</a>
        <a href="#gallery">Gallery</a>
        <a href="#inquiry" class="nav-cta">Plan Your Week</a>
      </nav>
    </header>
  `;
}

export function hero() {
  return `
    <section id="top" class="hero" aria-labelledby="hero-title">
      <div class="hero-media" aria-hidden="true">
        ${mediaImage({ src: media.hero, className: "hero-image", width: 1800, height: 1200, priority: true })}
        <div class="hero-vignette"></div>
      </div>
      <div class="hero-content" data-reveal>
        <p class="eyebrow">Esquel, Chubut, Patagonia Argentina</p>
        <h1 id="hero-title">Private Patagonia water few anglers will ever touch.</h1>
        <p class="hero-copy">A 435,000 acre estancia. Ninety-six miles of private trout water. A week built for the angler who wants silence, rarity, and the kind of comfort that disappears into the landscape.</p>
        <div class="hero-actions" aria-label="Primary actions">
          <a class="button button-primary" href="#inquiry">Plan Your Week</a>
          <a class="button button-secondary" href="mailto:${contact.email}?subject=Estancia%20Tecka%20Lodge%20Inquiry">Email Inquiry</a>
        </div>
      </div>
      <aside class="hero-proof" aria-label="Experience highlights" data-reveal>
        <span>Private ranch water</span>
        <span>November-April season</span>
        <span>Intimate lodge hospitality</span>
      </aside>
    </section>
  `;
}

export function intro() {
  return `
    <section class="section intro-section" aria-labelledby="intro-title">
      <div class="intro-copy" data-reveal>
        <p class="eyebrow">The rare week</p>
        <h2 id="intro-title">No crowds. No performance. Just Patagonia at private scale.</h2>
      </div>
      <div class="intro-body" data-reveal>
        <p>Tecka is not a place to collect. It is a place to enter slowly: morning light on the pampas, drift boats slipping through private water, firelight waiting at the lodge, and days measured by the river instead of the clock.</p>
        <a class="text-link" href="#water">Explore the Water</a>
      </div>
      <figure class="intro-image" data-reveal>
        ${mediaImage({ src: media.waterWide, alt: "Private Patagonia water at Estancia Tecka", width: 1500, height: 900 })}
      </figure>
    </section>
  `;
}

export function trustBar() {
  return `
    <section class="section trust-section" aria-labelledby="trust-title">
      <div class="trust-heading" data-reveal>
        <p class="eyebrow">Rarity is the luxury</p>
        <h2 id="trust-title">A private ranch holding large enough to change the way a week feels.</h2>
      </div>
      <div class="fact-grid" data-reveal>
        ${facts.map((fact) => `<div class="fact"><strong>${fact.value}</strong><span>${fact.label}</span></div>`).join("")}
      </div>
      <div class="testimonial-row" aria-label="Published guest notes" data-reveal>
        ${testimonials.map((item) => `
          <figure class="quote-card">
            <blockquote>${item.quote}</blockquote>
            <figcaption>${item.name} <span>${item.detail}</span></figcaption>
          </figure>
        `).join("")}
      </div>
    </section>
  `;
}

export function editorial({ id, kicker, title, copy, imageSrc, alt, cta, reverse = false, stats = [] }) {
  return `
    <section id="${id}" class="section editorial-section ${reverse ? "reverse" : ""}" aria-labelledby="${id}-title">
      <div class="editorial-media" data-reveal>
        ${mediaImage({ src: imageSrc, alt, width: 1500, height: 1100 })}
      </div>
      <div class="editorial-copy" data-reveal>
        <p class="eyebrow">${kicker}</p>
        <h2 id="${id}-title">${title}</h2>
        <p>${copy}</p>
        ${stats.length ? `<ul class="quiet-list">${stats.map((stat) => `<li>${stat}</li>`).join("")}</ul>` : ""}
        ${cta ? `<a class="text-link" href="#inquiry">${cta}</a>` : ""}
      </div>
    </section>
  `;
}

export function gallerySection() {
  return `
    <section id="gallery" class="gallery-section" aria-labelledby="gallery-title">
      <div class="gallery-intro" data-reveal>
        <p class="eyebrow">Field notes in light</p>
        <h2 id="gallery-title">The week should already feel half remembered.</h2>
        <a class="text-link" href="${media.publicVideo}" target="_blank" rel="noreferrer">Watch Public Tecka Video</a>
      </div>
      <div class="gallery-grid" data-reveal>
        ${gallery.map((item, index) => `
          <figure class="gallery-item gallery-item-${index + 1}">
            ${mediaImage({ src: item.src, alt: item.alt, width: index === 0 ? 1700 : 1100, height: index === 0 ? 1100 : 1300 })}
          </figure>
        `).join("")}
      </div>
    </section>
  `;
}

export function faqSection() {
  return `
    <section class="section faq-section" aria-labelledby="faq-title">
      <div class="faq-heading" data-reveal>
        <p class="eyebrow">Before the flight south</p>
        <h2 id="faq-title">Questions worth answering quietly.</h2>
      </div>
      <div class="faq-list" data-reveal>
        ${faqs.map((faq, index) => `
          <details ${index === 0 ? "open" : ""}>
            <summary>${faq.question}</summary>
            <p>${faq.answer}</p>
          </details>
        `).join("")}
      </div>
    </section>
  `;
}

export function inquiry() {
  return `
    <section id="inquiry" class="inquiry-section" aria-labelledby="inquiry-title">
      <div class="inquiry-media" aria-hidden="true">
        ${mediaImage({ src: media.lodgeFire, className: "inquiry-image", width: 1700, height: 1100 })}
        <div class="inquiry-vignette"></div>
      </div>
      <div class="inquiry-content">
        <div class="inquiry-copy" data-reveal>
          <p class="eyebrow">Begin the Patagonia week</p>
          <h2 id="inquiry-title">The right week at Tecka is planned, not booked.</h2>
          <p>Tell the lodge how you like to fish, who will travel with you, and when Patagonia is calling. The form sends through Netlify Forms, with the public lodge email as the direct fallback.</p>
          <div class="contact-lines">
            <a href="mailto:${contact.email}?subject=Estancia%20Tecka%20Lodge%20Inquiry">${contact.email}</a>
            <a href="${contact.officialContactUrl}" target="_blank" rel="noreferrer">Official inquiry page</a>
          </div>
        </div>
        <form id="inquiry-form" class="inquiry-form" name="tecka-luxury-inquiry" method="POST" data-netlify="true" netlify-honeypot="bot-field" aria-describedby="form-status" data-contact-email="${contact.email}" data-reveal>
          <input type="hidden" name="form-name" value="tecka-luxury-inquiry">
          <p class="honeypot"><label>Leave this field empty <input name="bot-field" autocomplete="off"></label></p>
          <div class="field span-2"><label for="name">Name</label><input id="name" name="name" type="text" autocomplete="name" required></div>
          <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="phone">Phone</label><input id="phone" name="phone" type="tel" autocomplete="tel"></div>
          <div class="field"><label for="country">Country</label><input id="country" name="country" type="text" autocomplete="country-name"></div>
          <div class="field"><label for="preferred-season">Preferred Season</label><select id="preferred-season" name="preferred-season"><option value="">Select a season</option><option>November-December</option><option>January-February</option><option>March-April</option><option>Flexible</option></select></div>
          <div class="field"><label for="anglers">Anglers</label><input id="anglers" name="anglers" type="number" min="1" max="20" inputmode="numeric"></div>
          <div class="field"><label for="non-anglers">Non-anglers</label><input id="non-anglers" name="non-anglers" type="number" min="0" max="20" inputmode="numeric"></div>
          <div class="field"><label for="experience-level">Experience Level</label><select id="experience-level" name="experience-level"><option value="">Select experience</option><option>Experienced angler</option><option>Intermediate angler</option><option>New to fly fishing</option><option>Mixed group</option></select></div>
          <div class="field"><label for="desired-week">Desired Week</label><input id="desired-week" name="desired-week" type="text" placeholder="Example: early March"></div>
          <div class="field span-2"><label for="message">What would make this week exceptional?</label><textarea id="message" name="message" rows="5"></textarea></div>
          <button class="button button-primary span-2" type="submit">Request Availability</button>
          <p id="form-status" class="form-status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>
  `;
}

export function footer() {
  return `
    <footer class="site-footer">
      <p>Estancia Tecka Lodge. Private fly fishing near Esquel, Chubut, Patagonia Argentina.</p>
      <div>
        <a href="mailto:${contact.email}?subject=Estancia%20Tecka%20Lodge%20Inquiry">${contact.email}</a>
        <a href="${contact.officialContactUrl}" target="_blank" rel="noreferrer">Official contact</a>
      </div>
      <small>Public details and imagery referenced from the official lodge website and public lodge listings.</small>
    </footer>
  `;
}
