import type { APIRoute } from "astro";
import { articles } from "../content/posts";
import { archives, permalink } from "../site/routes";

export const GET: APIRoute = async ({ site }) => {
  const posts = await articles();
  const paths = [...(await archives(posts)).map((page) => page.path), ...posts.map(permalink)];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`).join("\n")}
</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
