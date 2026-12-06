import "server-only";
import { cacheLife } from "next/cache";
import { createHighlighter, type ThemeRegistration } from "shiki";

export type CodeLang = "javascript" | "typescript" | "yaml";

// Muted palette matched to the site tokens: colour separates token kinds
// without competing with the UI around it.
const theme: ThemeRegistration = {
  name: "portfolio",
  type: "dark",
  colors: { "editor.background": "#00000000", "editor.foreground": "#c9ccd1" },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#5c6068" } },
    {
      scope: ["keyword", "storage", "storage.type", "keyword.operator.new", "keyword.control"],
      settings: { foreground: "#a5a8f7" },
    },
    { scope: ["keyword.operator"], settings: { foreground: "#8a8f98" } },
    {
      scope: ["string", "string.template", "punctuation.definition.string"],
      settings: { foreground: "#9fd4b4" },
    },
    {
      scope: ["constant.numeric", "constant.language", "constant.character"],
      settings: { foreground: "#e3c57a" },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: "#eef0f2" },
    },
    {
      scope: ["entity.name.type", "support.class", "entity.name.class", "support.type"],
      settings: { foreground: "#8fc8e8" },
    },
    {
      scope: ["variable.other.property", "support.variable.property", "meta.object-literal.key"],
      settings: { foreground: "#c9ccd1" },
    },
    { scope: ["entity.name.tag", "entity.other.attribute-name"], settings: { foreground: "#a5a8f7" } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: "#7d828a" } },
    {
      scope: ["punctuation.definition.template-expression", "punctuation.section.embedded"],
      settings: { foreground: "#a5a8f7" },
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
