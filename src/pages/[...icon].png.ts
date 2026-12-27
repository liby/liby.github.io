import type { APIRoute } from "astro";
import sharp from "sharp";
import { appIcons, iconInk, quotePath } from "../site/icons";

export function getStaticPaths() {
  return [{ path: "favicon-32x32", size: 32 }, ...appIcons].map(({ path, size }) => ({
    params: { icon: path },
    props: { size },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { size } = props;
  const viewBox = size === 32 ? "0 0 16 16" : "-4 -4 24 24";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${viewBox}">
    <path fill="${iconInk}" d="${quotePath}"/>
  </svg>`;
  const png = await sharp(new TextEncoder().encode(svg))
    .flatten({ background: "#faf8f2" })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
