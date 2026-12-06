import { snippetSources, type SnippetId } from "@/content/snippets";
import { highlight, type CodeLang } from "@/lib/highlight";
import { CodeCardClient, type CodeExample } from "./code-card-client";

const examples: { id: SnippetId; project: string; lang: CodeLang; title: string }[] = [
  { id: "liveflow", project: "LiveFlow", lang: "javascript", title: "Pipe socket chunks into FFmpeg" },
  { id: "smartcut", project: "SmartCut", lang: "typescript", title: "Turn a Stripe payment into credits" },
  { id: "whispr", project: "Whispr", lang: "typescript", title: "Stream prompt ideas from the edge" },
];

const langLabel: Record<CodeLang, string> = { javascript: "JS", typescript: "TS", yaml: "YAML" };

export async function CodeCard() {
  const resolved: CodeExample[] = await Promise.all(
    examples.map(async ({ id, project, lang, title }) => {
      const source = snippetSources[id];
      const [start, end] = source.lines;
      return {
        id,
        project,
        title,
        lang: langLabel[lang],
        file: source.path.split("/").pop()!,
        path: `${source.repo}/${source.path}`,
        lines: `L${start}–${end}`,
        lineStart: start,
        href: `https://github.com/krisshh-24/${source.repo}/blob/${source.sha}/${source.path}#L${start}-L${end}`,
        code: source.code,
        html: await highlight(source.code, lang),
      };
    }),
  );

  return <CodeCardClient examples={resolved} />;
}
