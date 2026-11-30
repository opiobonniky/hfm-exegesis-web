import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "VITE_LAUNCH_");
  return {
    root: resolve(__dirname, "launch"),
    envDir: __dirname,
    envPrefix: "VITE_LAUNCH_",
    base: "./",
    build: {
      outDir: resolve(__dirname, "dist-launch"),
      emptyOutDir: true,
    },
    plugins: [{
      name: "launch-release-metadata",
      generateBundle() {
        this.emitFile({
          type: "asset",
          fileName: "signup.php",
          source: readFileSync(resolve(__dirname, "launch/signup.php")),
        });
        for (const file of ["launch-social.jpg", "hanken-grotesk-LICENSE.txt", "spectral-LICENSE.txt"]) {
          this.emitFile({
            type: "asset",
            fileName: `assets/${file}`,
            source: readFileSync(resolve(__dirname, "launch/assets", file)),
          });
        }
      },
      transformIndexHtml(html: string) {
        const url = env.VITE_LAUNCH_PRIVACY_URL;
        if (env.VITE_LAUNCH_PUBLIC === "1" && !url) throw new Error("Set the approved launch privacy URL before building a public release.");
        if (url && new URL(url).protocol !== "https:") throw new Error("Use an HTTPS launch privacy URL.");
        if (url) {
          html = html.replaceAll('https://app.exegesisproject.org/privacy', url.replaceAll("&", "&amp;").replaceAll('"', "&quot;"));
        }
        const gtmId = env.VITE_LAUNCH_GTM_ID;
        if (gtmId) {
          if (!/^GTM-[A-Z0-9]+$/.test(gtmId)) throw new Error("Use a valid launch GTM container ID.");
          html = html.replace('name="launch-gtm-id" content=""', `name="launch-gtm-id" content="${gtmId}"`);
        }
        return env.VITE_LAUNCH_PUBLIC === "1"
          ? html.replace("noindex, nofollow", "index, follow")
          : html;
      },
    }],
  };
});
