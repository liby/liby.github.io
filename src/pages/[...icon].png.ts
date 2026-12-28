import type { APIRoute } from "astro";
import sharp from "sharp";
import { appIcons, faviconPath, iconInk, quotePath } from "../site/icons";

export function getStaticPaths() {
  return [
    {
      params: { icon: "favicon-32x32" },
      props: { width: 32, viewBox: "0 0 16 16", path: faviconPath },
    },
    ...appIcons.map(({ path, size }) => ({
      params: { icon: path },
      props: { width: size, viewBox: "-4 -4 24 24" },
    })),
    {
      params: { icon: "share" },
      // Center the 14-unit mark at 300 px so both square and wide crops keep the tips.
      props: { width: 1200, height: 630, viewBox: "-20 -6.7 56 29.4" },
    },
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const { width, height = width, viewBox, path = quotePath } = props;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">
    <path fill="${iconInk}" d="${path}"/>
  </svg>`;
  const png = await sharp(new TextEncoder().encode(svg))
    .flatten({ background: "#faf8f2" })
    .png()
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
};
