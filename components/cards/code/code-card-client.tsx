"use client";

import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { GitHubIcon } from "@/components/ui/brand-icons";
import { Card } from "@/components/ui/card";
import { panelId, tabId, Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";
import type { SnippetId } from "@/content/snippets";

export type CodeExample = {
  id: SnippetId;
  project: string;
  title: string;
  lang: string;
  file: string;
  path: string;
  lines: string;
  lineStart: number;
  href: string;
  code: string;
  html: string;
};

const ID_PREFIX = "code-card";

export function CodeCardClient({ examples }: { examples: CodeExample[] }) {
  const [active, setActive] = useState<SnippetId>(examples[0].id);
  const example = examples.find((e) => e.id === active)!;

  return (
    <Card className="overflow-hidden" translate="no">
      <div className="flex items-stretch justify-between gap-2 border-b border-line">
        <Tabs
          items={examples.map((e) => ({
            id: e.id,
            label: (
              <>
                <span className="rounded-[3px] bg-surface-3 px-1 text-[10px] leading-4 text-fg-muted">
                  {e.lang}
                </span>
                <span>
                  <span className="text-fg-subtle">{e.id}/</span>
                  {e.file}
                </span>
              </>
            ),
          }))}
          value={active}
          onChange={setActive}
          idPrefix={ID_PREFIX}
          label="Code examples"
          className="min-w-0 overflow-x-auto"
          tabClassName="h-11 px-4 font-mono text-xs"
        />
        <div className="flex shrink-0 items-center gap-1 pr-2">
          <CopyButton code={example.code} />
          <a
            href={example.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`View ${example.path} on GitHub`}
            className="grid size-8 place-items-center rounded-md text-fg-subtle transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg"
          >
            <GitHubIcon className="size-4" />
          </a>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={example.id}
          role="tabpanel"
          id={panelId(ID_PREFIX, example.id)}
          aria-labelledby={tabId(ID_PREFIX, example.id)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line px-4 py-2.5">
            <p className="text-sm text-fg">
              <span className="text-fg-muted">{example.project}</span>
              <span className="text-fg-subtle"> · </span>
              {example.title}
            </p>
            <p className="font-mono text-2xs text-fg-subtle">
              {example.path} · {example.lines}
            </p>
          </div>

          <div
            className="code-block max-h-[22rem] overflow-auto overscroll-contain"
            style={{ "--line-start": example.lineStart - 1 } as CSSProperties}
            dangerouslySetInnerHTML={{ __html: example.html }}
          />

          <div className="border-t border-line bg-canvas/40 px-4 py-4">
            <p className="font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">
              {outputTitles[example.id]}
            </p>
            <div className="mt-3">{outputs[example.id]}</div>
          </div>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}

function CopyButton({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setState("copied");
    } catch {
      setState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 1600);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label="Copy code"
        className="grid size-8 place-items-center rounded-md text-fg-subtle transition-colors duration-(--duration-fast) hover:bg-surface-2 hover:text-fg"
      >
        {state === "copied" ? (
          <Check className="size-4 text-ok" aria-hidden />
        ) : (
          <Copy className="size-4" aria-hidden />
        )}
      </button>
      <span role="status" className="sr-only">
        {state === "copied" ? "Code copied" : state === "failed" ? "Copy failed" : ""}
      </span>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Output panels: what each excerpt actually produces.                */
/* ------------------------------------------------------------------ */

const outputTitles: Record<SnippetId, string> = {
  liveflow: "What the FFmpeg flags do",
  smartcut: "Webhook in, transaction out",
  whispr: "How the client parses the response",
};

const outputs: Record<SnippetId, ReactNode> = {
  liveflow: <FfmpegFlags />,
  smartcut: <StripeMapping />,
  whispr: <SuggestionParse />,
};

const ffmpegFlags: [string, string][] = [
  ["-i -", "Read input from stdin: the WebM chunks written from the socket."],
  ["-preset ultrafast -tune zerolatency", "Fastest x264 encode with no look-ahead buffering, trading compression for delay."],
  ["-r 25 -g 50 -keyint_min 25 -sc_threshold 0", "25 fps with a keyframe at least every 2 s, and none inserted on scene cuts, so the ingest server gets a steady GOP."],
  ["-crf 25 -pix_fmt yuv420p -profile:v main -level 3.1", "Constant-quality H.264 in a pixel format and profile players accept."],
  ["-c:a aac -b:a 128k -ar 44100", "Re-encode Opus audio to 128 kbps AAC at 44.1 kHz."],
  ["-f flv rtmp://…/live2/<key>", "Wrap in FLV, the container RTMP carries, and push to YouTube ingest."],
];

function FfmpegFlags() {
  return (
    <dl className="grid gap-x-6 gap-y-2.5 text-sm md:grid-cols-[minmax(0,16rem)_1fr]">
      {ffmpegFlags.map(([flag, meaning]) => (
        <div key={flag} className="contents">
          <dt className="font-mono text-xs leading-5 text-fg">
            {/* Keep each "-flag value" pair together; browsers break after hyphens. */}
            {flag.split(/ (?=-)/).map((pair, i) => (
              <Fragment key={i}>
                {i > 0 ? " " : null}
                <span className="whitespace-nowrap">{pair}</span>
              </Fragment>
            ))}
          </dt>
          <dd className="mb-1.5 text-fg-muted md:mb-0">{meaning}</dd>
        </div>
      ))}
    </dl>
  );
}

// Credit packs from SmartCut's constants/index.ts.
const plans = [
  { name: "Pro Package", price: 40, credits: 120 },
  { name: "Premium Package", price: 199, credits: 2000 },
] as const;

function StripeMapping() {
  const [planIndex, setPlanIndex] = useState(0);
  const plan = plans[planIndex];

  // Same mapping as the route handler above. Stripe metadata values are
  // strings, which is why the handler wraps credits in Number().
  const event = {
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test_…",
        amount_total: plan.price * 100,
        metadata: { plan: plan.name, credits: String(plan.credits), buyerId: "665f…" },
      },
    },
  };
  const { id, amount_total, metadata } = event.data.object;
  const transaction = {
    stripeId: id,
    amount: amount_total ? amount_total / 100 : 0,
    plan: metadata?.plan || "",
    credits: Number(metadata?.credits) || 0,
    buyerId: metadata?.buyerId || "",
  };

  return (
    <div>
      <div role="radiogroup" aria-label="Credit pack" className="inline-flex rounded-md border border-line p-0.5">
        {plans.map((p, i) => (
          <button
            key={p.name}
            type="button"
            role="radio"
            aria-checked={i === planIndex}
            onClick={() => setPlanIndex(i)}
            className={cn(
              "h-7 rounded-[5px] px-2.5 text-xs transition-colors duration-(--duration-fast)",
              i === planIndex ? "bg-surface-3 text-fg" : "text-fg-subtle hover:text-fg-muted",
            )}
          >
            {p.name} · ${p.price}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <JsonBlock label="event (example)" value={event.data.object} />
        <JsonBlock label="createTransaction(…)" value={transaction} highlight={["amount", "credits"]} />
      </div>
      <p className="mt-3 text-sm text-fg-muted">
        <code className="font-mono text-xs text-fg">createTransaction</code> saves the record, then{" "}
        <code className="font-mono text-xs text-fg">updateCredits</code> adds{" "}
        <span className="text-fg tabular-nums">{transaction.credits}</span> to the buyer&apos;s balance.
      </p>
    </div>
  );
}

function JsonBlock({
  label,
  value,
  highlight = [],
}: {
  label: string;
  value: Record<string, unknown>;
  highlight?: string[];
}) {
  return (
    <div className="min-w-0 rounded-md border border-line bg-surface-1">
      <p className="border-b border-line px-3 py-1.5 font-mono text-2xs text-fg-subtle">{label}</p>
      <pre className="overflow-x-auto px-3 py-2 font-mono text-xs leading-5">
        {"{"}
        <JsonEntries value={value} depth={1} highlight={highlight} />
        {"}"}
      </pre>
    </div>
  );
}

function JsonEntries({
  value,
  depth,
  highlight,
}: {
  value: Record<string, unknown>;
  depth: number;
  highlight: string[];
}) {
  const pad = "  ".repeat(depth);
  return Object.entries(value).map(([key, v]) => {
    const nested = typeof v === "object" && v !== null;
    return (
      <span key={key} className={cn("block", depth === 1 && highlight.includes(key) && "bg-accent-soft")}>
        {pad}
        <span className="text-fg-muted">{key}</span>
        <span className="text-fg-subtle">: </span>
        {nested ? (
          <>
            <span className="text-fg-subtle">{"{"}</span>
            <JsonEntries value={v as Record<string, unknown>} depth={depth + 1} highlight={highlight} />
            {pad}
            <span className="text-fg-subtle">{"}"}</span>
          </>
        ) : typeof v === "number" ? (
          <span className="text-[#e3c57a]">{v}</span>
        ) : (
          <span className="text-[#9fd4b4]">&quot;{String(v)}&quot;</span>
        )}
      </span>
    );
  });
}

// The format example given to the model in the route's own prompt.
const exampleResponse =
  "What's a hobby you have recently started?||If you could have dinner with any historical figure, who would it be?||What's a simple thing that makes you happy?";

function SuggestionParse() {
  const parts = exampleResponse.split("||");
  const questions = parts.map((q) => q.trim()).filter(Boolean);

  return (
    <div className="space-y-3 text-sm">
      <p className="font-mono text-xs leading-5 break-words text-fg-muted">
        {parts.map((part, i) => (
          <span key={i}>
            {i > 0 ? <span className="rounded-[3px] bg-accent-soft px-0.5 text-accent">||</span> : null}
            {part}
          </span>
        ))}
      </p>
      <p className="font-mono text-2xs text-fg-subtle">
        .split(&quot;||&quot;).map((q) =&gt; q.trim()).filter(Boolean)
      </p>
      <ul className="flex flex-wrap gap-2">
        {questions.map((q) => (
          <li key={q} className="rounded-md border border-line bg-surface-1 px-2.5 py-1.5 text-fg">
            {q}
          </li>
        ))}
      </ul>
    </div>
  );
}
