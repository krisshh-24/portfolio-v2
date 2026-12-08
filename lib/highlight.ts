import "server-only";
import { cacheLife } from "next/cache";
import { createHighlighter, type ThemeRegistration } from "shiki";

export type CodeLang = "javascript" | "typescript" | "yaml";

// Desaturated palette matched to the site tokens. Every token clears WCAG AA
// (4.5:1) against the card surface; comments sit lowest at about 5.6:1.
const theme: ThemeRegistration = {
  name: "portfolio",
  type: "dark",
  colors: { "editor.background": "#00000000", "editor.foreground": "#dcdfe3" },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#868b94" } },
    {
      scope: ["keyword", "storage", "storage.type", "keyword.operator.new", "keyword.control"],
      settings: { foreground: "#b8baff" },
    },
    { scope: ["keyword.operator"], settings: { foreground: "#a3a8b0" } },
    {
      scope: ["string", "string.template", "punctuation.definition.string"],
      settings: { foreground: "#aee3c4" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.character"],
      settings: { foreground: "#f0d38c" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#f7f8f8" },
    },
    {
      scope: ["entity.name.type", "support.class", "entity.name.class", "support.type"],
      settings: { foreground: "#a3d6f2" },
    },
    {
      scope: ["variable.other.property", "support.variable.property", "meta.object-literal.key"],
      settings: { foreground: "#dcdfe3" },
    },
    { scope: ["entity.name.tag", "entity.other.attribute-name"], settings: { foreground: "#b8baff" } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: "#9ca1a9" } },
    {
      scope: ["punctuation.definition.template-expression", "punctuation.section.embedded"],
      settings: { foreground: "#b8baff" },
    },
  ],
};

const highlighter = createHighlighter({
  themes: [theme],
  langs: ["javascript", "typescript", "yaml"],
});

/** Highlight at build time so no highlighter code ships to the browser. */
export async function highlight(code: string, lang: CodeLang): Promise<string> {
  "use cache";
  cacheLife("max");
  return (await highlighter).codeToHtml(code, { lang, theme: "portfolio" });
}
