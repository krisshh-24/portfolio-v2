"use client";

import { motion } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";
import { complete, runCommand } from "./commands";

type Entry = { id: number; command: string; output?: ReactNode; animate: boolean };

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

export function Terminal({ className }: { className?: string }) {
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
    const result = runCommand(command);
    if (result.clear) {
      setEntries([]);
      return;
    }
    setEntries((prev) => [
      ...prev,
      { id: nextId.current++, command, output: result.output, animate: true },
    ]);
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

  return (
    <div
      translate="no"
      className={cn(
        "flex flex-col overflow-hidden rounded-lg border border-line-strong bg-surface-1 transition-colors duration-(--duration-base) focus-within:border-fg-subtle shadow-[0_24px_64px_-24px_rgb(0_0_0/0.8)]",
        className,
      )}
    >
      <div className="flex h-10 items-center justify-between border-b border-line px-4">
        <div aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-surface-3" />
          <span className="size-2.5 rounded-full bg-surface-3" />
          <span className="size-2.5 rounded-full bg-surface-3" />
        </div>
        <p className="font-mono text-2xs text-fg-subtle">krish@portfolio — zsh</p>
        <span aria-hidden className="w-[42px]" />
      </div>

      <div
        ref={scrollRef}
        onMouseUp={focusInput}
        className="h-72 overflow-y-auto overscroll-contain px-4 py-3 font-mono text-sm sm:h-96"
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
    </div>
  );
}
