// Published links include CJK punctuation that GitHub-style slugs drop.
export function publishedMarkup() {
  return {
    name: "published-markup",
    element: {
      filter: ["h2", "h3", "a"],
      visit(node, ctx) {
        if (node.tagName === "a") {
          if (/^https?:/.test(node.properties?.href)) {
            ctx.setProperty(node, "target", "_blank");
            ctx.setProperty(node, "rel", "noreferrer");
          }
          return;
        }
        const text = ctx.textContent(node);
        if (/[：「」，？]/.test(text)) {
          ctx.setProperty(
            node,
            "id",
            text.toLowerCase().replace(/[+/%]/g, "").replaceAll(" ", "-"),
          );
        }
      },
    },
  };
}
