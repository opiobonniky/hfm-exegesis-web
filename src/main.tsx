import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { installDomStabilityGuards } from "@/lib/domStability";

// Must run before React mounts: Google Translate deletes React-owned text nodes
// and replaces them with <font> wrappers, which breaks every later commit that
// removes them. See @/lib/domStability.
installDomStabilityGuards();

// The app can paint with fallback fonts even when a network blocks Google Fonts.
function loadWebFonts() {
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700&family=Inter:wght@300;400;500;600;700&display=swap";
  document.head.append(stylesheet);
}

if (document.readyState === "complete") loadWebFonts();
else window.addEventListener("load", loadWebFonts, { once: true });

// ── Service worker management ────────────────────────────────────────────────
// Migrate legacy caching workers once in development. Do not unregister the
// messaging worker on every navigation: that breaks background subscriptions.
// The current /sw.js bypasses fetch caching on localhost.
const DEV_WORKER_MIGRATION_KEY = 'exegesis:dev-push-worker:v1';
async function prepareServiceWorker() {
  if (!("serviceWorker" in navigator)) return true;

  if (import.meta.env.DEV) {
    if (localStorage.getItem(DEV_WORKER_MIGRATION_KEY)) return true;
    const isAppWorker = (worker?: ServiceWorker | null) =>
      Boolean(worker && new URL(worker.scriptURL).pathname === "/sw.js");
    const wasControlled = isAppWorker(navigator.serviceWorker.controller);
    const registrations = (await navigator.serviceWorker.getRegistrations()).filter(
      (registration) =>
        isAppWorker(registration.active) ||
        isAppWorker(registration.installing) ||
        isAppWorker(registration.waiting),
    );
    const removals = await Promise.all(
      registrations.map(async (registration) => {
        const removed = await registration.unregister();
        if (removed) console.log("[SW] Unregistered:", registration.scope);
        return removed;
      }),
    );

    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(key => key.startsWith('exegesis-')).map((key) => caches.delete(key)));
    }
    localStorage.setItem(DEV_WORKER_MIGRATION_KEY, 'done');

    // A removed worker controls this document until the next navigation. Do not
    // mount against its stale module graph; reload once after unregistering it.
    if (wasControlled && removals.some(Boolean)) {
      window.location.reload();
      return false;
    }
  } else {
    window.addEventListener("load", () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log("🔁 SW registered:", registration.scope);
        })
        .catch((err) => {
          console.error("❌ SW registration failed:", err);
        });
    });
  }

  return true;
}

void prepareServiceWorker()
  .catch((error) => {
    console.warn("[SW] Cleanup failed; continuing without cleanup", error);
    return true;
  })
  .then((shouldMount) => {
    if (!shouldMount) return;

    createRoot(document.getElementById("root")!).render(
      <RouteErrorBoundary onReset={() => window.location.reload()}>
        <App />
      </RouteErrorBoundary>,
    );
  });
