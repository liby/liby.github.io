import { faviconPath, iconInk } from "../site/icons";

export function GET() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="32" height="32" fill="${iconInk}">
    <style>@media (prefers-color-scheme: dark) { svg { fill: #fafafa } }</style>
    <path d="${faviconPath}"/>
  </svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml" } });
}
