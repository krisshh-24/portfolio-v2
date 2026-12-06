"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { panelId, tabId, Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";

// Mirrors SmartCut's transformation configs (constants/index.ts) and the URLs
// next-cloudinary 6.16.0's getCldImageUrl builds from them. Inputs are limited
// to letters, digits and spaces so encodeURI matches the library's encoding.

type TypeId = "restore" | "removeBackground" | "fill" | "remove" | "recolor";

const types: { id: TypeId; label: string; subtitle: string }[] = [
  { id: "restore", label: "Restore", subtitle: "Refine images by removing noise and imperfections" },
  { id: "removeBackground", label: "Remove background", subtitle: "Removes the background of the image using AI" },
  { id: "fill", label: "Generative fill", subtitle: "Enhance an image's dimensions using AI outpainting" },
  { id: "remove", label: "Object remove", subtitle: "Identify and eliminate objects from images" },
  { id: "recolor", label: "Object recolor", subtitle: "Identify and recolor objects from the image" },
];

const aspectRatios = {
  "1:1": { label: "Square", height: 1000 },
  "3:4": { label: "Portrait", height: 1334 },
  "9:16": { label: "Phone", height: 1778 },
} as const;
type Aspect = keyof typeof aspectRatios;

const ID_PREFIX = "transform";
const clean = (value: string) => value.replace(/[^a-zA-Z0-9 ]/g, "").slice(0, 24);

function build(type: TypeId, prompt: string, color: string, aspect: Aspect) {
  const p = prompt.trim();
  const c = color.trim();
  const params = (pairs: [string, string][]) =>
    pairs
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}_${encodeURI(v)}`)
      .join(";");

  switch (type) {
    case "restore":
      return { config: { restore: true }, segment: "e_gen_restore" };
    case "removeBackground":
      return { config: { removeBackground: true }, segment: "e_background_removal" };
    case "fill":
      return {
        config: { fillBackground: true },
        segment: `b_gen_fill,ar_1000:${aspectRatios[aspect].height},c_pad`,
      };
    case "remove":
      return {
        config: { remove: { prompt: p, removeShadow: true, multiple: true } },
        segment: `e_gen_remove:${params([["prompt", p], ["multiple", "true"], ["remove-shadow", "true"]])}`,
      };
    case "recolor":
      return {
        config: { recolor: { prompt: p, to: c, multiple: true } },
        segment: `e_gen_recolor:${params([["prompt", p], ["to-color", c], ["multiple", "true"]])}`,
      };
  }
}

const inputClass =
  "h-9 w-full rounded-md border border-line-strong bg-surface-2 px-3 text-sm text-fg transition-colors duration-(--duration-fast) placeholder:text-fg-subtle hover:border-line-bright focus-visible:border-fg-subtle";

export function TransformPlayground() {
  const [type, setType] = useState<TypeId>("remove");
  const [prompt, setPrompt] = useState("person");
  const [color, setColor] = useState("blue");
  const [aspect, setAspect] = useState<Aspect>("3:4");

  const { config, segment } = build(type, prompt, color, aspect);
  const meta = types.find((t) => t.id === type)!;

  return (
    <Card className="overflow-hidden" translate="no">
      <div className="border-b border-line">
        <Tabs
          items={types.map((t) => ({ id: t.id, label: t.label }))}
          value={type}
          onChange={setType}
          idPrefix={ID_PREFIX}
          label="Transformation"
          className="overflow-x-auto"
          tabClassName="h-11 px-3.5 text-sm"
        />
      </div>

      <div
        role="tabpanel"
        id={panelId(ID_PREFIX, type)}
        aria-labelledby={tabId(ID_PREFIX, type)}
        className="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]"
      >
        <div className="space-y-4 border-b border-line px-4 py-5 md:border-r md:border-b-0 md:px-6">
          <div>
            <p className="text-md font-medium text-fg">{meta.label}</p>
            <p className="mt-1 text-sm text-fg-muted">{meta.subtitle}</p>
          </div>

          {type === "remove" || type === "recolor" ? (
            <label className="block">
              <span className="text-xs text-fg-muted">Object to {type === "remove" ? "remove" : "recolor"}</span>
              <input
                name="prompt"
                value={prompt}
                onChange={(e) => setPrompt(clean(e.target.value))}
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. person…"
                className={cn(inputClass, "mt-1.5")}
              />
            </label>
          ) : null}

          {type === "recolor" ? (
            <label className="block">
              <span className="text-xs text-fg-muted">Replacement colour</span>
              <input
                name="color"
                value={color}
                onChange={(e) => setColor(clean(e.target.value))}
                autoComplete="off"
                spellCheck={false}
                placeholder="e.g. blue…"
                className={cn(inputClass, "mt-1.5")}
              />
            </label>
          ) : null}

          {type === "fill" ? (
            <fieldset>
              <legend className="text-xs text-fg-muted">Aspect ratio</legend>
              <div className="mt-1.5 inline-flex rounded-md border border-line p-0.5">
                {(Object.keys(aspectRatios) as Aspect[]).map((key) => (
                  <label
                    key={key}
                    className={cn(
                      "flex h-7 cursor-pointer items-center rounded-[5px] px-2.5 text-xs transition-colors duration-(--duration-fast) has-focus-visible:outline-2 has-focus-visible:outline-accent",
                      aspect === key ? "bg-surface-3 text-fg" : "text-fg-subtle hover:text-fg-muted",
                    )}
                  >
                    <input
                      type="radio"
                      name="aspect"
                      value={key}
                      checked={aspect === key}
                      onChange={() => setAspect(key)}
                      className="sr-only"
                    />
                    {aspectRatios[key].label} {key}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : null}

          <p className="flex items-center justify-between border-t border-line pt-4 text-sm">
            <span className="text-fg-muted">Cost</span>
            <span className="font-mono text-fg tabular-nums">1 credit</span>
          </p>
        </div>

        <div className="min-w-0 space-y-4 px-4 py-5 md:px-6">
          <div>
            <p className="font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">Config</p>
            <pre className="mt-2 overflow-x-auto rounded-md border border-line bg-canvas/60 px-3 py-2 font-mono text-xs leading-5 text-fg-muted">
              {JSON.stringify(config, null, 2)}
            </pre>
          </div>
          <div>
            <p className="font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">Delivery URL</p>
            <p className="mt-2 rounded-md border border-line bg-canvas/60 px-3 py-2 font-mono text-xs leading-5 break-all text-fg-subtle">
              res.cloudinary.com/&lt;cloud&gt;/image/upload/
              <span className="rounded-[3px] bg-accent-soft px-0.5 text-fg">{segment}</span>
              /c_limit,w_1000/f_auto/q_auto/v1/&lt;publicId&gt;
            </p>
            <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-xs">
              <dt className="font-mono text-fg">{segment.split(/[:,]/)[0]}</dt>
              <dd className="text-fg-muted">The transformation, run by Cloudinary when the URL is requested</dd>
              <dt className="font-mono text-fg">c_limit,w_1000</dt>
              <dd className="text-fg-muted">Scale down to at most 1000 px wide</dd>
              <dt className="font-mono text-fg">f_auto/q_auto</dt>
              <dd className="text-fg-muted">Best format and quality for the requesting browser</dd>
            </dl>
          </div>
        </div>
      </div>
    </Card>
  );
}
