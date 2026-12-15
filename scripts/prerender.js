import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { createServer } from "vite";

const root = dirname(fileURLToPath(import.meta.url)).replace(/[\\/]scripts$/, "");
const dist = join(root, "dist");
const routes = ["/", "/login", "/signup", "/privacy", "/terms", "/404"];

const vite = await createServer({
    root,
    configFile: join(root, "vite.config.js"),
    server: { middlewareMode: true },
    appType: "custom",
});

try {
    const template = await readFile(join(dist, "index.html"), "utf8");
    const { render } = await vite.ssrLoadModule("/src/entry-server.jsx");
    const { getRouteSeo, canonicalUrl } = await vite.ssrLoadModule("/src/seo/routeSeo.js");

    for (const route of routes) {
        const seo = getRouteSeo(route);
        const canonical = canonicalUrl(seo.canonical || route);
        const appHtml = render(route);
        const robots = seo.noindex
            ? "noindex, nofollow, max-image-preview:large"
            : "index, follow, max-image-preview:large";

        const html = template
            .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)
            .replace(/<title>[^<]*<\/title>/, `<title>${seo.title}</title>`)
            .replace(
                /<meta name="description"[^>]*>/,
                `<meta name="description" content="${seo.description}" />`
            )
            .replace(
                /<meta name="robots"[^>]*>/,
                `<meta name="robots" content="${robots}" />`
            )
            .replace(
                /<link rel="canonical"[^>]*>/,
                `<link rel="canonical" href="${canonical}" />`
            )
            .replace(
                /<meta property="og:title"[^>]*>/,
                `<meta property="og:title" content="${seo.title}" />`
            )
            .replace(
                /<meta property="og:description"[^>]*>/,
                `<meta property="og:description" content="${seo.description}" />`
            )
            .replace(
                /<meta property="og:url"[^>]*>/,
                `<meta property="og:url" content="${canonical}" />`
            );

        const outputPath =
            route === "/" ? join(dist, "index.html") : join(dist, route.slice(1), "index.html");
        await mkdir(dirname(outputPath), { recursive: true });
        await writeFile(outputPath, html, "utf8");
    }

    console.log(`Prerendered ${routes.length} routes.`);
} finally {
    await vite.close();
}
