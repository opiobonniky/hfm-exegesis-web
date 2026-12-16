import type { Plugin } from "vite";
import { LANDING_FEATURED_PLANS, LANDING_HERO, LANDING_SECTIONS } from "../src/features/Auth/constants/landing";

const marker = "<!-- public-home-preview -->";
const start = "<!-- public-home-preview:start -->";
const end = "<!-- public-home-preview:end -->";
const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");

const preview = `${start}
<style>
  #public-home-preview {
    background: #142334;
    color: #fff;
    min-height: 70vh;
    padding: clamp(3rem, 10vw, 9rem) max(1.25rem, calc((100vw - 72rem) / 2));
    font-family: system-ui, sans-serif;
  }
  #public-home-preview h1 {
    font: bold clamp(2rem, 5vw, 3.4rem)/1.12 Georgia, serif;
    max-width: 19ch;
    margin: 1rem 0;
  }
  #public-home-preview p { max-width: 54ch; line-height: 1.55; margin: 1rem 0; }
  #public-home-preview nav { display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1.5rem; }
  #public-home-preview section + section { margin-top: 4rem; }
  #public-home-preview ul { padding-inline-start: 1.25rem; }
  #public-home-preview a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    color: inherit;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: .25em;
  }
  #public-home-preview:not([hidden]) ~ #root .startup-placeholder { display: none; }
</style>
<main id="public-home-preview" lang="en">
  <section>
    <p>${escapeHtml(LANDING_HERO.eyebrow)}</p>
    <h1>${escapeHtml(LANDING_HERO.title)}</h1>
    <p>${escapeHtml(LANDING_HERO.body)}</p>
    <nav aria-label="Get started">
      <a href="${escapeHtml(LANDING_HERO.primaryHref)}">${escapeHtml(LANDING_HERO.primaryLabel)}</a>
      <a href="#plans">${escapeHtml(LANDING_SECTIONS.plans.ctaLabel)}</a>
      <a href="${escapeHtml(LANDING_SECTIONS.cta.secondaryHref)}">${escapeHtml(LANDING_SECTIONS.cta.secondaryLabel)}</a>
    </nav>
  </section>
  <section id="plans" aria-labelledby="public-home-plans-heading">
    <h2 id="public-home-plans-heading">${escapeHtml(LANDING_SECTIONS.plans.title)}</h2>
    <p>${escapeHtml(LANDING_SECTIONS.plans.body)}</p>
    <ul>${LANDING_FEATURED_PLANS.map(plan => `
      <li><strong>${escapeHtml(plan.title)}</strong><p>${escapeHtml(plan.description)}</p></li>`).join("")}
    </ul>
  </section>
</main>
<script>
  (() => {
    const preview = document.getElementById("public-home-preview");
    if (location.pathname !== "/") {
      preview.hidden = true;
      return;
    }
    try {
      const language = localStorage.getItem("exegesis-language");
      const signedIn = localStorage.getItem("auth_token") && localStorage.getItem("user_data");
      preview.hidden = Boolean(signedIn || (language && language !== "en"));
    } catch { /* Storage may be disabled for first-time visitors. */ }
  })();
</script>
${end}`;

export function publicHomePreview(): Plugin {
  return {
    name: "public-home-preview",
    transformIndexHtml: {
      order: "post",
      handler(html, { server, originalUrl }) {
        const isHomepage = !server || new URL(originalUrl ?? "/", "http://localhost").pathname === "/";
        return html.replace(marker, isHomepage ? preview : "");
      },
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const index = bundle["index.html"];
        if (index?.type !== "asset" || typeof index.source !== "string") {
          throw new Error("Could not create the app shell from index.html");
        }
        const from = index.source.indexOf(start);
        const to = index.source.indexOf(end);
        if (from === -1 || to < from) throw new Error("Homepage preview missing from index.html");
        this.emitFile({
          type: "asset",
          fileName: "app-shell.html",
          source: index.source.slice(0, from) + index.source.slice(to + end.length),
        });
      },
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, _res, next) => {
        const { pathname } = new URL(req.url ?? "/", "http://localhost");
        if (pathname !== "/" && !pathname.split("/").pop()?.includes(".") &&
          (req.method === "GET" || req.method === "HEAD") && req.headers.accept?.includes("text/html")) {
          req.url = "/app-shell.html";
        }
        next();
      });
    },
  };
}
