import { satteriHighlightPlugin } from "@astrojs/markdown-satteri";
import { codeToHtml, isSupportedLanguage, pierreDark, pierreLight } from "@pierre/highlights";

// Retain the Pierre palette except for accents below 4.5:1 on the code surface.
function theme(source, replacements) {
  const result = structuredClone(source);
  for (const token of Object.values(result.style.syntax)) {
    if (replacements[token.color]) token.color = replacements[token.color];
  }
  return result;
}

const themes = {
  light: theme(pierreLight, {
    "#08c0ef": "#00698a",
    "#d5a910": "#805e00",
    "#d5901c": "#955a08",
    "#1ca1c7": "#06718a",
    "#d47628": "#a95212",
    "#199f43": "#147632",
    "#16a994": "#087968",
    "#17a5af": "#08777b",
    "#009fff": "#006fc0",
    "#d5512f": "#bc4628",
    "#18a46c": "#127852",
    "#1a85d4": "#116db4",
    "#8a8a8a": "#707070",
  }),
  dark: theme(pierreDark, { "#737373": "#a0acb8", "#636363": "#9298a0" }),
};

function highlight(source, language) {
  const lang = language === "git" ? "sh" : language;
  const html = codeToHtml(source, {
    lang: isSupportedLanguage(lang) ? lang : "text",
    themes,
    defaultColor: false,
  });
  return new TextDecoder().decode(html);
}

export function codeBlocks() {
  return satteriHighlightPlugin((source, language) => {
    const lines = source
      .split("\n")
      .map((_, i) => i + 1)
      .join("&#10;");
    return {
      type: "raw",
      value: `<div class="code" data-lines="${lines}">${highlight(source, language)}<button aria-label="Copy code">Copy</button></div>`,
    };
  });
}
