"use client";

import { Radio, Square } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";

// LiveFlow (krisshh-24/LiveStreamApp): browser capture → Socket.IO → FFmpeg → RTMP.
const stages = [
  {
    id: "camera",
    name: "Camera + mic",
    where: "Browser",
    detail: "getUserMedia({ video: true, audio: true }) feeds a muted preview and the recorder.",
    file: "App.jsx",
  },
  {
    id: "recorder",
    name: "MediaRecorder",
    where: "Browser",
    detail: "Records WebM with VP8 video at 250 kbps and Opus audio at 128 kbps, emitting a chunk every 100 ms.",
    file: "App.jsx",
  },
  {
    id: "socket",
    name: "Socket.IO",
    where: "Network",
    detail: "Each chunk is emitted as a binarystream event. The stream key was sent once with start-stream.",
    file: "App.jsx",
  },
  {
    id: "server",
    name: "Node server",
    where: "Express",
    detail: "Writes every chunk to FFmpeg's stdin while an encoder process is running.",
    file: "backend/index.js",
  },
  {
    id: "ffmpeg",
    name: "FFmpeg",
    where: "Child process",
    detail: "Decodes WebM from stdin, encodes H.264 (ultrafast, zerolatency) and AAC, and muxes FLV.",
    file: "backend/index.js",
  },
  {
    id: "youtube",
    name: "YouTube ingest",
    where: "RTMP",
    detail: "Receives FLV at rtmp://a.rtmp.youtube.com/live2/<stream key>.",
    file: "backend/index.js",
  },
] as const;

type StageId = (typeof stages)[number]["id"];
type Phase = "idle" | "live" | "stopping" | "stopped";
type LogLine = { id: number; at: number; text: string; tone?: "ok" | "muted" };

const CHUNK_MS = 100;
// Nominal bytes per chunk from the recorder's configured bitrates.
const BYTES_PER_CHUNK = ((250_000 + 128_000) / 8) * (CHUNK_MS / 1000);

const startSequence = [
  "socket.emit('start-stream', key)",
  "spawn('ffmpeg', options)  → rtmp://a.rtmp.youtube.com/live2/•••",
  "recorder.start(100)",
];
const stopSequence = [
  "recorder.stop()",
  "socket.emit('stop-stream')",
  "ffmpegProcess.stdin.end()",
  "ffmpegProcess.kill('SIGINT')",
];

function formatBytes(bytes: number) {
  return bytes < 1_000_000 ? `${(bytes / 1000).toFixed(1)} KB` : `${(bytes / 1_000_000).toFixed(2)} MB`;
}

export function StreamFlowCard() {
  const reduceMotion = useReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [chunks, setChunks] = useState(0);
  const [packets, setPackets] = useState<number[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [selected, setSelected] = useState<StageId>("recorder");
  const startedAt = useRef(0);
  const nextId = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const interval = useRef<ReturnType<typeof setInterval>>(undefined);
  const logRef = useRef<HTMLOListElement>(null);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      clearInterval(interval.current);
    },
    [],
  );

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [log]);

  const elapsed = () => (performance.now() - startedAt.current) / 1000;

  function pushLog(text: string, tone?: LogLine["tone"]) {
    setLog((prev) => [...prev.slice(-30), { id: nextId.current++, at: elapsed(), text, tone }]);
  }

  function schedule(fn: () => void, ms: number) {
    timers.current.push(setTimeout(fn, ms));
  }

  function start() {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    startedAt.current = performance.now();
    setChunks(0);
    setPackets([]);
    setLog([]);
    setPhase("live");

    startSequence.forEach((line, i) => schedule(() => pushLog(line), i * 180));
    schedule(() => {
      interval.current = setInterval(() => {
        setChunks((c) => c + 1);
        if (!reduceMotion) setPackets((p) => [...p, nextId.current++]);
      }, CHUNK_MS);
    }, startSequence.length * 180);
  }

  function stop() {
    clearInterval(interval.current);
    setPhase("stopping");
    stopSequence.forEach((line, i) => schedule(() => pushLog(line), i * 220));
    schedule(() => {
      pushLog("FFmpeg flushed and closed the RTMP session", "ok");
      setPhase("stopped");
    }, stopSequence.length * 220);
  }

  const stage = stages.find((s) => s.id === selected)!;
  const live = phase === "live";

  return (
    <Card className="overflow-hidden" translate="no">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="flex items-center gap-2 font-mono text-xs text-fg-muted">
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full transition-colors duration-(--duration-base)",
              live ? "bg-err" : phase === "stopping" ? "bg-warn" : "bg-fg-subtle",
            )}
          />
          <span className="text-fg">liveflow</span>
          <span className="text-fg-subtle">·</span>
          <span>{live ? "Live" : phase === "stopping" ? "Stopping…" : phase === "stopped" ? "Ended" : "Simulated broadcast"}</span>
        </p>
        {live ? (
          <Button size="sm" variant="secondary" onClick={stop}>
            <Square aria-hidden />
            End stream
          </Button>
        ) : (
          <Button size="sm" variant="secondary" onClick={start} disabled={phase === "stopping"}>
            <Radio aria-hidden />
            {phase === "stopped" ? "Go live again" : "Go live"}
          </Button>
        )}
      </div>

      <div className="px-4 pt-6 pb-5 md:px-6">
        <div className="relative">
          {/* Track with packets: one dot per 100 ms chunk travelling left to right. */}
          <div aria-hidden className="absolute top-4 right-[8%] left-[8%] hidden h-px bg-line-strong md:block">
            <AnimatePresence>
              {packets.map((id) => (
                // The wrapper spans the track, so translating it by 100% of its
                // own width moves the dot the full length on the compositor.
                <motion.span
                  key={id}
                  className="absolute inset-0"
                  initial={{ x: "0%", opacity: 0 }}
                  animate={{ x: "100%", opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.6, ease: "linear" }}
                  onAnimationComplete={() => setPackets((p) => p.filter((x) => x !== id))}
                >
                  <span className="absolute top-1/2 left-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
                </motion.span>
              ))}
            </AnimatePresence>
          </div>

          <ol aria-label="Broadcast pipeline" className="relative grid gap-1 md:grid-cols-6 md:gap-2">
            {stages.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setSelected(s.id)}
                  aria-pressed={selected === s.id}
                  className="group flex w-full items-center gap-3 rounded-md px-1 py-1.5 text-left md:flex-col md:gap-2 md:px-0 md:text-center"
                >
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-8 shrink-0 place-items-center rounded-full border bg-surface-1 transition-colors duration-(--duration-base)",
                      selected === s.id ? "border-fg-subtle bg-surface-3" : "border-line-strong group-hover:border-line-bright",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-colors duration-(--duration-base)",
                        live ? "bg-accent" : phase === "stopped" ? "bg-ok" : "bg-fg-subtle",
                      )}
                    />
                  </span>
                  <span className="min-w-0">
                    <span className={cn("block text-sm", selected === s.id ? "text-fg" : "text-fg-muted group-hover:text-fg")}>
                      {s.name}
                    </span>
                    <span className="block font-mono text-2xs text-fg-subtle">{s.where}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="grid border-t border-line md:grid-cols-2">
        <div className="border-b border-line px-4 py-4 md:border-r md:border-b-0 md:px-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={stage.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.12 }}
            >
              <p className="text-md font-medium text-fg">{stage.name}</p>
              <p className="mt-1.5 text-sm text-fg-muted">{stage.detail}</p>
              <p className="mt-2 font-mono text-2xs text-fg-subtle">{stage.file}</p>
            </motion.div>
          </AnimatePresence>

          <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
            <Stat label="Chunks sent" value={chunks.toLocaleString("en")} />
            <Stat label="Chunk rate" value={live ? "10 / s" : "—"} />
            <Stat label="Data (nominal)" value={formatBytes(chunks * BYTES_PER_CHUNK)} />
          </dl>
        </div>

        <div className="min-w-0 px-4 py-4 md:px-6">
          <p className="font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">Event log</p>
          <ol
            ref={logRef}
            aria-live="polite"
            className="mt-2 h-36 space-y-1 overflow-y-auto overscroll-contain font-mono text-xs"
          >
            {log.length === 0 ? (
              <li className="text-fg-subtle">Press Go live to start a simulated broadcast.</li>
            ) : (
              log.map((line) => (
                <li key={line.id} className="flex gap-3">
                  <span className="shrink-0 text-fg-subtle tabular-nums">{line.at.toFixed(2)}s</span>
                  <span className={cn("min-w-0 break-words", line.tone === "ok" ? "text-ok" : "text-fg-muted")}>
                    {line.text}
                  </span>
                </li>
              ))
            )}
          </ol>
        </div>
      </div>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="text-2xs text-fg-subtle">{label}</dt>
      <dd className="mt-0.5 truncate font-mono text-sm text-fg tabular-nums">{value}</dd>
    </div>
  );
}
