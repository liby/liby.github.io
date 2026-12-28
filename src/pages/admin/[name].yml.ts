import config from "../../editor/config.yml?raw";

export function getStaticPaths() {
  return import.meta.env.DEV ? [{ params: { name: "config" } }] : [];
}

export function GET() {
  return new Response(config, { headers: { "Content-Type": "application/yaml" } });
}
