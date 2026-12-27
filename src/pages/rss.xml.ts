import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { description, title } from "../site/brand.mjs";
import { articles } from "../content/posts";
import { permalink } from "../site/routes";
import { iconPath } from "../site/icons";

export const GET: APIRoute = async ({ site }) =>
  rss({
    title,
    description,
    site: site!,
    trailingSlash: false,
    xmlns: { dc: "http://purl.org/dc/elements/1.1/", atom: "http://www.w3.org/2005/Atom" },
    customData: `<atom:link href="${site}rss.xml" rel="self" type="application/rss+xml"/>
    <generator>Astro</generator><lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <image><url>${site}${iconPath(512)}.png</url><title>${title}</title><link>${site!.origin}</link></image>`,
    items: (await articles("rss")).map((post) => ({
      title: post.data.title,
      description: post.data.excerpt,
      link: permalink(post),
      pubDate: post.data.date,
      customData: `<dc:creator><![CDATA[${post.data.author}]]></dc:creator>`,
    })),
  });
