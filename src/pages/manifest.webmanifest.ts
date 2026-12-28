import { appName, shortName } from "../site/brand.mjs";
import { appIcons } from "../site/icons";

export function GET() {
  const manifest = {
    name: appName,
    short_name: shortName,
    start_url: "/",
    background_color: "#fff",
    theme_color: "#fff",
    display: "standalone",
    icons: appIcons.map(({ path, size }) => ({
      src: path + ".png",
      sizes: `${size}x${size}`,
      type: "image/png",
    })),
  };
  return new Response(JSON.stringify(manifest), {
    headers: { "Content-Type": "application/manifest+json" },
  });
}
