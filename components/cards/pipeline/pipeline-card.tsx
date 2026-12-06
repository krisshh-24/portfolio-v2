"use client";

import { Check, LoaderCircle, Lock, Minus, Play, RotateCcw, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { pipeline, type StageId } from "@/content/pipeline";
import { cn } from "@/lib/cn";

type Status = "idle" | "running" | "passed" | "failed" | "skipped" | "blocked";

const STEP_MS = 650;
const idle = () => Object.fromEntries(pipeline.map((s) => [s.id, "idle"])) as Record<StageId, Status>;

const statusLabel: Record<Status, string> = {
  idle: "not run",
  running: "running",
  passed: "passed",
  failed: "failed",
  skipped: "skipped",
  blocked: "blocked",
};

export function PipelineCard() {
  const [statuses, setStatuses] = useState(idle);
  const [selected, setSelected] = useState<StageId>("trigger");
  const [running, setRunning] = useState(false);
  const [injectError, setInjectError] = useState(false);
  const [result, setResult] = useState<"passed" | "failed" | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function reset() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setStatuses(idle());
    setRunning(false);
    setResult(null);
  }

  function run() {
    reset();
    setRunning(true);
    const failAt: StageId | null = injectError ? "typecheck" : null;

    pipeline.forEach((stage, i) => {
      timers.current.push(
        setTimeout(() => {
          setSelected(stage.id);
          setStatuses((s) => ({ ...s, [stage.id]: "running" }));
        }, i * STEP_MS),
        setTimeout(() => {
          if (stage.id === failAt) {
            timers.current.forEach(clearTimeout);
            setStatuses((s) => {
              const next = { ...s, [stage.id]: "failed" as Status };
              pipeline.slice(i + 1).forEach((later) => {
                next[later.id] = later.id === "deploy" ? "blocked" : "skipped";
              });
              return next;
            });
            setRunning(false);
            setResult("failed");
            return;
          }
          setStatuses((s) => ({ ...s, [stage.id]: "passed" }));
          if (i === pipeline.length - 1) {
            setRunning(false);
            setResult("passed");
          }
        }, (i + 1) * STEP_MS - 80),
      );
    });
  }

  const stage = pipeline.find((s) => s.id === selected)!;
  const stageStatus = statuses[stage.id];
  const ciStages = pipeline.filter((s) => s.runner === "GitHub Actions");
  const deployStage = pipeline.find((s) => s.runner === "Vercel")!;

  return (
    <Card className="overflow-hidden" translate="no">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2 font-mono text-xs text-fg-muted">
          <span className="text-fg">ci.yml</span>
          <span className="text-fg-subtle">·</span>
          <span>{result === "failed" ? "Checks failed" : result === "passed" ? "All checks passed" : "Simulated run"}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-8 cursor-pointer items-center gap-2 rounded-md px-2 text-sm text-fg-muted transition-colors duration-(--duration-fast) select-none hover:text-fg">
            <input
              type="checkbox"
              checked={injectError}
              onChange={(e) => setInjectError(e.target.checked)}
              disabled={running}
              className="size-3.5 accent-err"
            />
            Inject a type error
          </label>
          {result || running ? (
            <Button size="sm" variant="ghost" onClick={reset} disabled={running}>
              <RotateCcw aria-hidden />
              Reset
            </Button>
          ) : null}
          <Button size="sm" variant="secondary" onClick={run} disabled={running}>
            <Play aria-hidden />
            {running ? "Running…" : "Run pipeline"}
          </Button>
        </div>
      </div>

      <div className="px-4 pt-5 pb-4 md:px-6">
        <ol aria-label="Pipeline stages" className="flex flex-col md:flex-row md:items-center">
          {ciStages.map((s, i) => (
            <Fragment key={s.id}>
              {i > 0 ? <Connector done={statuses[ciStages[i - 1].id] === "passed"} /> : null}
              <StageButton
                name={s.name}
                status={statuses[s.id]}
                selected={selected === s.id}
                onSelect={() => setSelected(s.id)}
              />
            </Fragment>
          ))}
          <Connector done={statuses.build === "passed"} dashed />
          <StageButton
            name={deployStage.name}
            note="Vercel"
            status={statuses.deploy}
            selected={selected === "deploy"}
            onSelect={() => setSelected("deploy")}
          />
        </ol>
      </div>

      <div className="border-t border-line">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stage.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
            className="grid gap-5 px-4 py-5 md:grid-cols-2 md:px-6"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-md font-medium text-fg">{stage.name}</h4>
                <span className="rounded-sm border border-line px-1.5 font-mono text-2xs leading-5 text-fg-subtle">
                  {stage.runner}
                </span>
              </div>
              <p className="mt-2 text-sm text-fg-muted">{stage.summary}</p>
              <p className="mt-3 text-sm text-fg-muted">
                <span className="text-fg-subtle">Fails when: </span>
                {stage.failsWhen}
              </p>
              {stageStatus === "failed" ? (
                <p className="mt-3 rounded-md border border-err/30 bg-err/10 px-3 py-2 font-mono text-xs text-err">
                  error TS2322: Type &apos;number&apos; is not assignable to type &apos;string&apos;.
                  <span className="block text-fg-subtle">Injected for this demo.</span>
                </p>
              ) : null}
              {stageStatus === "blocked" ? (
                <p className="mt-3 rounded-md border border-line-strong bg-surface-2 px-3 py-2 text-xs text-fg-muted">
                  The required check failed, so the pull request can&apos;t merge and production
                  never sees this commit. Vercel still builds a preview for review.
                </p>
              ) : null}
            </div>
            <pre className="min-w-0 overflow-x-auto rounded-md border border-line bg-canvas/60 px-3 py-2.5 font-mono text-xs leading-5 text-fg-muted">
              {stage.config}
            </pre>
          </motion.div>
        </AnimatePresence>
      </div>

      <p role="status" className="sr-only">
        {result === "passed" ? "Pipeline passed." : result === "failed" ? "Pipeline failed at Typecheck. Build skipped, deploy blocked." : ""}
      </p>
    </Card>
  );
}

function StageButton({
  name,
  note,
  status,
  selected,
  onSelect,
}: {
  name: string;
  note?: string;
  status: Status;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <li className="md:flex-none">
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        aria-label={`${name}${note ? ` (${note})` : ""}, ${statusLabel[status]}`}
        className={cn(
          "flex w-full items-center gap-2 rounded-md border px-2.5 py-1 text-sm md:py-1.5 transition-colors duration-(--duration-fast) md:w-auto",
          selected
            ? "border-line-bright bg-surface-3 text-fg"
            : "border-line bg-surface-1 text-fg-muted hover:border-line-strong hover:text-fg",
          status === "skipped" && !selected && "text-fg-subtle",
        )}
      >
        <StatusIcon status={status} />
        <span>{name}</span>
        {note ? <span className="font-mono text-2xs text-fg-subtle">{note}</span> : null}
      </button>
    </li>
  );
}

function StatusIcon({ status }: { status: Status }) {
  const base = "size-3.5 shrink-0";
  switch (status) {
    case "running":
      return <LoaderCircle aria-hidden className={cn(base, "animate-spin text-warn")} />;
    case "passed":
      return <Check aria-hidden className={cn(base, "text-ok")} />;
    case "failed":
      return <X aria-hidden className={cn(base, "text-err")} />;
    case "skipped":
      return <Minus aria-hidden className={cn(base, "text-fg-subtle")} />;
    case "blocked":
      return <Lock aria-hidden className={cn(base, "text-fg-subtle")} />;
    default:
      return <span aria-hidden className="size-3.5 shrink-0 rounded-full border border-fg-subtle" />;
  }
}

function Connector({ done, dashed }: { done: boolean; dashed?: boolean }) {
  return (
    <li aria-hidden className="ml-[1.05rem] h-2 w-px md:ml-0 md:h-px md:w-auto md:min-w-3 md:flex-1">
      <span
        className={cn(
          "block size-full transition-colors duration-(--duration-slow)",
          dashed
            ? "border-l border-dashed md:border-t md:border-l-0"
            : "bg-line-bright",
          done && (dashed ? "border-ok/60" : "bg-ok/60"),
          dashed && !done && "border-fg-subtle",
        )}
      />
    </li>
  );
}
