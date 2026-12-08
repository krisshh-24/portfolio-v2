"use client";

import { Maximize2, Minus, SquareTerminal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { setGlowTheme } from "@/lib/glow-theme";
import { complete, runCommand, type CommandEffect } from "./commands";

type Entry = { id: number; command: string; output?: ReactNode; animate: boolean };
type WindowState = "open" | "minimized" | "zoomed" | "closed";

const SUGGESTIONS = ["help", "about", "experience", "projects", "stack"];

function Prompt() {
  return (
    <span aria-hidden className="shrink-0 select-none">
      <span className="text-ok">krish</span>
      <span className="text-fg-subtle">@portfolio</span>
      <span className="text-fg-subtle"> ~ </span>
      <span className="text-fg-muted">$</span>
    </span>
  );
}

function commonPrefix(values: string[]) {
  return values.reduce((prefix, value) => {
    let i = 0;
    while (i < prefix.length && prefix[i] === value[i]) i++;
    return prefix.slice(0, i);
  });
}

export function Terminal({
  className,
  onCommand,
}: {
  className?: string;
  /** Called whenever a command runs, e.g. to animate the hero behind it. */
  onCommand?: () => void;
}) {
  const [entries, setEntries] = useState<Entry[]>(() => [
    { id: 0, command: "whoami", output: runCommand("whoami").output, animate: false },
  ]);
  const [input, setInput] = useState("");
  const [candidates, setCandidates] = useState<string[]>([]);
  const history = useRef<string[]>(["whoami"]);
  const historyIndex = useRef<number | null>(null);
  const nextId = useRef(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [windowState, setWindowState] = useState<WindowState>("open");

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries]);

  function execute(raw: string) {
    const command = raw.trim();
    setInput("");
    setCandidates([]);
    historyIndex.current = null;

    if (!command) {
      setEntries((prev) => [...prev, { id: nextId.current++, command: "", animate: true }]);
      return;
    }

    history.current.push(command);
    onCommand?.();
    const result = runCommand(command);
    if (result.clear) {
      setEntries([]);
      return;
    }
    setEntries((prev) => [
      ...prev,
      { id: nextId.current++, command, output: result.output, animate: true },
    ]);
    if (result.effect) applyEffect(result.effect);
  }

  // Let the printed output land before acting on it.
  function applyEffect(effect: CommandEffect) {
    if (effect.type === "theme") {
      setGlowTheme(effect.value);
    } else if (effect.type === "close") {
      setTimeout(() => setWindowState("closed"), 450);
    } else if (effect.type === "contact") {
      setTimeout(() => {
        document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => document.getElementById("contact-name")?.focus({ preventScroll: true }), 800);
      }, 450);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    execute(input);
  }

  function recall(direction: -1 | 1) {
    const list = history.current;
    if (!list.length) return;
    const current = historyIndex.current ?? list.length;
    const next = Math.min(Math.max(current + direction, 0), list.length);
    historyIndex.current = next === list.length ? null : next;
    setInput(next === list.length ? "" : list[next]);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowUp") {
      event.preventDefault();
      recall(-1);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      recall(1);
    } else if (event.key === "Tab" && input.trim()) {
      // Only capture Tab when there is something to complete, so keyboard
      // users can still tab out of an empty prompt.
      const matches = complete(input);
      if (!matches.length) return;
      event.preventDefault();
      if (matches.length === 1) {
        setInput(matches[0] === "open" ? "open " : matches[0]);
        setCandidates([]);
      } else {
        setInput(commonPrefix(matches));
        setCandidates(matches);
      }
    } else if (
      event.ctrlKey &&
      event.key.toLowerCase() === "c" &&
      event.currentTarget.selectionStart === event.currentTarget.selectionEnd
    ) {
      // Ctrl+C is copy on Windows/Linux, so only cancel when nothing is selected.
      event.preventDefault();
      setEntries((prev) => [
        ...prev,
        { id: nextId.current++, command: `${input}^C`, animate: true },
      ]);
      setInput("");
      setCandidates([]);
    }
  }

  function focusInput() {
    // Don't steal focus from a text selection inside the output.
    if (window.getSelection()?.toString()) return;
    inputRef.current?.focus({ preventScroll: true });
  }

  if (windowState === "closed") {
    return (
      <div className="flex justify-center">
        <button
          type="button"
          onClick={() => {
            setWindowState("open");
            requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
          }}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-line-strong bg-surface-1/90 px-4 text-sm text-fg-muted backdrop-blur-md transition-colors duration-(--duration-fast) hover:border-line-bright hover:text-fg"
        >
          <SquareTerminal aria-hidden className="size-4" />
          Reopen terminal
        </button>
      </div>
    );
  }

  const controls = [
    { label: "Close terminal", color: "bg-[#ff5f57]", Icon: X, onClick: () => setWindowState("closed") },
    {
      label: windowState === "minimized" ? "Restore terminal" : "Minimise terminal",
      color: "bg-[#febc2e]",
      Icon: Minus,
      onClick: () => setWindowState((w) => (w === "minimized" ? "open" : "minimized")),
    },
    {
      label: windowState === "zoomed" ? "Shrink terminal" : "Expand terminal",
      color: "bg-[#28c840]",
      Icon: Maximize2,
      onClick: () => setWindowState((w) => (w === "zoomed" ? "open" : "zoomed")),
    },
  ];

  return (
    <div
      translate="no"
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border border-line-strong bg-surface-1 text-left transition-colors duration-(--duration-base) focus-within:border-fg-subtle shadow-[0_24px_64px_-24px_rgb(0_0_0/0.8)]",
        className,
      )}
    >
      <div className="flex h-10 items-center justify-between border-b border-line px-4">
        {/* macOS window controls; glyphs appear on hover, as on the real thing. */}
        <div className="group/controls flex gap-1.5">
          {controls.map(({ label, color, Icon, onClick }) => (
            <button
              key={color}
              type="button"
              aria-label={label}
              title={label}
              onClick={onClick}
              className={cn(
                "grid size-3 place-items-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)] focus-visible:outline-offset-1",
                color,
              )}
            >
              <Icon
                aria-hidden
                strokeWidth={3}
                className="size-2 text-black/60 opacity-0 transition-opacity duration-(--duration-fast) group-hover/controls:opacity-100 group-focus-within/controls:opacity-100"
              />
            </button>
          ))}
        </div>
        <p className="font-mono text-2xs text-fg-subtle">krish@portfolio — zsh</p>
        <span aria-hidden className="w-[52px]" />
      </div>

      <AnimatePresence initial={false}>
        {windowState !== "minimized" ? (
          <motion.div
            key="body"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div
              ref={scrollRef}
              onMouseUp={focusInput}
              className={cn(
                "overflow-y-auto overscroll-contain px-4 py-3 font-mono text-sm transition-[height] duration-(--duration-slow) ease-out",
                windowState === "zoomed" ? "h-[36rem]" : "h-72 sm:h-96",
              )}
            >
              <div role="log" aria-live="polite" aria-label="Terminal output" className="space-y-3">
                {entries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={entry.animate ? { opacity: 0, y: 4 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <p className="flex gap-2">
                      <Prompt />
                      <span className="break-all text-fg">{entry.command}</span>
                    </p>
                    {entry.output ? (
                      <div className="mt-1 break-words text-fg-muted">{entry.output}</div>
                    ) : null}
                  </motion.div>
                ))}
              </div>

              {entries.length <= 1 ? (
                <p className="mt-3 text-fg-subtle">
                  Type <span className="text-fg-muted">help</span> to see what this terminal can do.
                </p>
              ) : null}

              <form onSubmit={onSubmit} className="mt-3 flex gap-2">
                <Prompt />
                <label htmlFor="terminal-input" className="sr-only">
                  Terminal command
                </label>
                <input
                  ref={inputRef}
                  id="terminal-input"
                  name="command"
                  value={input}
                  onChange={(e) => {
                    setInput(e.target.value);
                    setCandidates([]);
                  }}
                  onKeyDown={onKeyDown}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  className="min-w-0 flex-1 bg-transparent text-fg caret-accent outline-none focus-visible:outline-none"
                />
              </form>
              {candidates.length ? (
                <p className="mt-1 text-fg-subtle">{candidates.join("   ")}</p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 border-t border-line px-3 py-2">
              <span className="mr-1 shrink-0 font-mono text-2xs text-fg-subtle">Try</span>
              {SUGGESTIONS.map((command) => (
                <button
                  key={command}
                  type="button"
                  onClick={() => execute(command)}
                  className="h-7 shrink-0 rounded-sm border border-line px-2 font-mono text-xs text-fg-muted transition-colors duration-(--duration-fast) hover:border-line-strong hover:bg-surface-2 hover:text-fg"
                >
                  {command}
                </button>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
