"use client";

import { ArrowLeft, ArrowRight, CreditCard, Database, Globe, ImageIcon, KeyRound, Server } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, type ComponentType } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { panelId, tabId, Tabs } from "@/components/ui/tabs";
import { archEdges, archNodes, flows, type ArchEdge, type Flow, type NodeId } from "@/content/architecture";
import { cn } from "@/lib/cn";

const VIEW_H = 64;
const ID_PREFIX = "arch";

const icons: Record<NodeId, ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  browser: Globe,
  clerk: KeyRound,
  server: Server,
  mongo: Database,
  cloudinary: ImageIcon,
  stripe: CreditCard,
};

const nodeById = Object.fromEntries(archNodes.map((n) => [n.id, n])) as Record<NodeId, (typeof archNodes)[number]>;
const edgeById = Object.fromEntries(archEdges.map((e) => [e.id, e])) as Record<string, ArchEdge>;

type Mode = "components" | Flow["id"];

function edgePath(edge: ArchEdge) {
  const a = nodeById[edge.from];
  const b = nodeById[edge.to];
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const bend = edge.bend ?? 0;
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend;
  return `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
}

export function ArchitectureCard() {
  const [mode, setMode] = useState<Mode>("components");
  const [selectedNode, setSelectedNode] = useState<NodeId>("server");
  const [step, setStep] = useState(0);

  const flow = mode === "components" ? null : flows.find((f) => f.id === mode)!;
  const activeStep = flow?.steps[step];
  const activeEdge = activeStep ? edgeById[activeStep.edge] : null;

  function edgeState(edge: ArchEdge): "active" | "related" | "dim" | "idle" {
    if (flow) {
      if (edge.id === activeEdge?.id) return "active";
      return flow.steps.some((s) => s.edge === edge.id) ? "related" : "dim";
    }
    return edge.from === selectedNode || edge.to === selectedNode ? "related" : "dim";
  }

  function nodeState(id: NodeId): "selected" | "related" | "dim" {
    if (flow) {
      if (activeEdge && (activeEdge.from === id || activeEdge.to === id)) return "selected";
      const inFlow = flow.steps.some((s) => {
        const e = edgeById[s.edge];
        return e.from === id || e.to === id;
      });
      return inFlow ? "related" : "dim";
    }
    if (id === selectedNode) return "selected";
    const connected = archEdges.some(
      (e) => (e.from === selectedNode && e.to === id) || (e.to === selectedNode && e.from === id),
    );
    return connected ? "related" : "dim";
  }

  function selectNode(id: NodeId) {
    setMode("components");
    setSelectedNode(id);
  }

  function changeMode(next: Mode) {
    setMode(next);
    setStep(0);
  }

  return (
    <Card className="overflow-hidden" translate="no">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pr-3">
        <Tabs<Mode>
          items={[
            { id: "components", label: "Components" },
            ...flows.map((f) => ({ id: f.id, label: f.short })),
          ]}
          value={mode}
          onChange={changeMode}
          idPrefix={ID_PREFIX}
          label="Architecture view"
          className="min-w-0 overflow-x-auto"
          tabClassName="h-11 px-3 text-sm sm:px-3.5"
        />
        <span className="hidden pl-4 font-mono text-2xs text-fg-subtle sm:block">smartcut</span>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className="flex items-center border-b border-line px-3 py-6 sm:px-6 lg:border-r lg:border-b-0 lg:py-10">
          <div className="relative mx-auto aspect-[100/64] w-full max-w-2xl">
            <svg
              viewBox={`0 0 100 ${VIEW_H}`}
              className="absolute inset-0 size-full overflow-visible"
              aria-hidden
            >
              {archEdges.map((edge) => {
                const state = edgeState(edge);
                const reverse = state === "active" && activeStep?.reverse;
                return (
                  <path
                    key={edge.id}
                    d={edgePath(edge)}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth={state === "active" ? 1.5 : 1}
                    className={cn(
                      "transition-[stroke,opacity] duration-(--duration-base)",
                      state === "active" && "edge-flow stroke-accent",
                      reverse && "edge-flow-reverse",
                      state === "related" && "stroke-fg-subtle",
                      state === "idle" && "stroke-line-strong",
                      state === "dim" && "stroke-line",
                    )}
                  />
                );
              })}
            </svg>

            {archNodes.map((node) => {
              const Icon = icons[node.id];
              const state = nodeState(node.id);
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => selectNode(node.id)}
                  aria-pressed={mode === "components" && selectedNode === node.id}
                  style={{ left: `${node.x}%`, top: `${(node.y / VIEW_H) * 100}%` }}
                  className={cn(
                    "absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-md border bg-surface-1 px-2 py-1.5 text-left whitespace-nowrap transition-[border-color,background-color,opacity] duration-(--duration-base) sm:gap-2 sm:px-2.5",
                    state === "selected" && "border-fg-subtle bg-surface-3",
                    state === "related" && "border-line-bright",
                    state === "dim" && "border-line opacity-45 hover:opacity-80",
                  )}
                >
                  <Icon aria-hidden className="size-3.5 shrink-0 text-fg-muted" />
                  <span className="flex flex-col">
                    <span className="text-xs leading-4 text-fg sm:text-sm sm:leading-5">{node.label}</span>
                    <span className="hidden text-2xs leading-4 text-fg-subtle sm:block">{node.role}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div
          role="tabpanel"
          id={panelId(ID_PREFIX, mode)}
          aria-labelledby={tabId(ID_PREFIX, mode)}
          className="min-w-0 px-4 py-5 sm:px-6"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={flow ? flow.id : selectedNode}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              {flow ? (
                <FlowPanel flow={flow} step={step} onStep={setStep} />
              ) : (
                <NodePanel id={selectedNode} onSelect={selectNode} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Card>
  );
}

function NodePanel({ id, onSelect }: { id: NodeId; onSelect: (id: NodeId) => void }) {
  const node = nodeById[id];
  const connections = archEdges.filter((e) => e.from === id || e.to === id);

  return (
    <div>
      <h4 className="text-md font-medium text-fg">{node.label}</h4>
      <p className="font-mono text-2xs text-fg-subtle">{node.role}</p>

      <ul className="mt-4 space-y-2 text-sm text-fg-muted">
        {node.responsibilities.map((r) => (
          <li key={r} className="flex gap-2">
            <span aria-hidden className="mt-2 size-1 shrink-0 rounded-full bg-fg-subtle" />
            {r}
          </li>
        ))}
      </ul>

      <h5 className="mt-5 font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">Connections</h5>
      <ul className="mt-2 space-y-1">
        {connections.map((edge) => {
          const outgoing = edge.from === id;
          const other = nodeById[outgoing ? edge.to : edge.from];
          return (
            <li key={edge.id}>
              <button
                type="button"
                onClick={() => onSelect(other.id)}
                className="group flex w-full items-baseline gap-2 rounded-sm py-0.5 text-left text-sm"
              >
                <span aria-hidden className="w-3 shrink-0 font-mono text-xs text-fg-subtle">
                  {outgoing ? "→" : "←"}
                </span>
                <span className="shrink-0 text-fg transition-colors group-hover:text-accent">
                  {other.label}
                </span>
                <span className="min-w-0 truncate text-fg-subtle">{edge.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <h5 className="mt-5 font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">Files</h5>
      <ul className="mt-2 space-y-0.5 font-mono text-xs text-fg-muted">
        {node.files.map((f) => (
          <li key={f} className="break-all">
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

function FlowPanel({ flow, step, onStep }: { flow: Flow; step: number; onStep: (i: number) => void }) {
  const last = flow.steps.length - 1;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-md font-medium text-fg">{flow.name}</h4>
        <p className="font-mono text-2xs text-fg-subtle tabular-nums">
          Step {step + 1} of {flow.steps.length}
        </p>
      </div>

      <ol className="mt-4 space-y-1">
        {flow.steps.map((s, i) => {
          const edge = edgeById[s.edge];
          const [from, to] = s.reverse ? [edge.to, edge.from] : [edge.from, edge.to];
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => onStep(i)}
                aria-current={i === step ? "step" : undefined}
                className={cn(
                  "flex w-full gap-3 rounded-md px-2 py-2 text-left text-sm transition-colors duration-(--duration-fast)",
                  i === step ? "bg-surface-2 text-fg" : "text-fg-subtle hover:text-fg-muted",
                )}
              >
                <span
                  className={cn(
                    "grid size-5 shrink-0 place-items-center rounded-full border font-mono text-2xs tabular-nums",
                    i === step ? "border-accent text-accent" : "border-line-strong",
                  )}
                >
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-2xs text-fg-subtle">
                    {nodeById[from].label} → {nodeById[to].label}
                  </span>
                  {s.text}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 flex justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={() => onStep(step - 1)} disabled={step === 0}>
          <ArrowLeft aria-hidden />
          Back
        </Button>
        <Button size="sm" variant="secondary" onClick={() => onStep(step + 1)} disabled={step === last}>
          Next
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </div>
  );
}
