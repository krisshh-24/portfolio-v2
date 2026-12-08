import type { ReactNode } from "react";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { stack } from "@/content/stack";

// A fixed lookup table. Input is only ever matched against these keys;
// nothing is evaluated, fetched or executed.

export type GlowTheme = "indigo" | "red";

/** Side effects the terminal performs after printing a command's output. */
export type CommandEffect =
  | { type: "close" }
  | { type: "contact" }
  | { type: "theme"; value: GlowTheme };

export type CommandResult = { output?: ReactNode; clear?: boolean; effect?: CommandEffect };

type Command = {
  description: string;
  usage?: string;
  /** Easter eggs: left out of help and completion, found by curiosity. */
  hidden?: boolean;
  run: (args: string[]) => CommandResult;
};

const Muted = ({ children }: { children: ReactNode }) => (
  <span className="text-fg-subtle">{children}</span>
);

const Accent = ({ children }: { children: ReactNode }) => (
  <span className="text-fg">{children}</span>
);

function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  const external = !href.startsWith("/") && !href.startsWith("mailto:");
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
    >
      {children}
    </a>
  );
}

function Rows({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <div className="grid grid-cols-[minmax(0,9ch)_1fr] gap-x-4 sm:grid-cols-[minmax(0,12ch)_1fr]">
      {rows.map(([left, right], i) => (
        <div key={i} className="contents">
          <span className="truncate text-fg">{left}</span>
          <span className="text-fg-muted">{right}</span>
        </div>
      ))}
    </div>
  );
}

const projectSlugs = projects.map((p) => p.slug);

export const commands: Record<string, Command> = {
  help: {
    description: "List available commands",
    run: () => ({
      output: (
        <>
          <Rows
            rows={Object.entries(commands)
              .filter(([, cmd]) => !cmd.hidden)
              .map(([name, cmd]) => [cmd.usage ?? name, cmd.description])}
          />
          <p className="mt-2">
            <Muted>There are a few more. Curious? Try </Muted>ls -a
          </p>
        </>
      ),
    }),
  },
  whoami: {
    description: "The short version",
    run: () => ({
      output: (
        <p>
          <Accent>{profile.name}</Accent> <Muted>·</Muted> {experience[0].role.toLowerCase()} @{" "}
          {experience[0].company.toLowerCase()} <Muted>·</Muted> ci/cd + full-stack
        </p>
      ),
    }),
  },
  about: {
    description: "Who I am",
    run: () => ({
      output: (
        <>
          <p>
            <Accent>{profile.name}</Accent> — {experience[0].role} at {experience[0].company}.
          </p>
          <p className="mt-1 text-fg-muted">
            I work on CI/CD and release automation, and build full-stack products with Next.js
            and Node outside work.
          </p>
        </>
      ),
    }),
  },
  experience: {
    description: "Where I work and what I built",
    run: () => {
      const job = experience[0];
      return {
        output: (
          <>
            <p>
              <Accent>{job.company}</Accent> <Muted>·</Muted> {job.role}
            </p>
            <ul className="mt-1 space-y-1 text-fg-muted">
              {job.areas.map((h) => (
                <li key={h} className="flex gap-2">
                  <Muted>–</Muted>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </>
        ),
      };
    },
  },
  projects: {
    description: "Things I've built",
    run: () => ({
      output: (
        <>
          <Rows rows={projects.map((p) => [p.slug, p.tagline])} />
          <p className="mt-2">
            <Muted>Run </Muted>open &lt;name&gt;<Muted> for details.</Muted>
          </p>
        </>
      ),
    }),
  },
  open: {
    description: "Details for one project",
    usage: "open <name>",
    run: ([slug]) => {
      const project = projects.find((p) => p.slug === slug?.toLowerCase());
      if (!project) {
        return {
          output: (
            <p className="text-err">
              {slug ? `open: no project named "${slug}". ` : "open: missing project name. "}
              <Muted>Try one of: {projectSlugs.join(", ")}</Muted>
            </p>
          ),
        };
      }
      return {
        output: (
          <>
            <p>
              <Accent>{project.name}</Accent> <Muted>— {project.tagline}</Muted>
            </p>
            <p className="mt-1 text-fg-muted">{project.summary}</p>
            <p className="mt-1">
              <Muted>stack </Muted>
              <span className="text-fg-muted">{project.stack.join(" · ")}</span>
            </p>
            <p className="mt-1 flex flex-wrap gap-x-4">
              <ExtLink href={project.repo}>source ↗</ExtLink>
              {project.live ? <ExtLink href={project.live}>live ↗</ExtLink> : null}
            </p>
          </>
        ),
      };
    },
  },
  stack: {
    description: "Tools I work with, by area",
    run: () => ({
      output: <Rows rows={stack.map((g) => [g.area.split(" ")[0].toLowerCase(), g.items.join(", ")])} />,
    }),
  },
  contact: {
    description: "How to reach me",
    run: () => ({
      output: (
        <Rows
          rows={[
            ["email", <ExtLink key="e" href={`mailto:${profile.email}`}>{profile.email}</ExtLink>],
            ["github", <ExtLink key="g" href={profile.links.github}>krisshh-24</ExtLink>],
            ["linkedin", <ExtLink key="l" href={profile.links.linkedin}>krish-sagar</ExtLink>],
            ["form", <ExtLink key="f" href="/#contact">jump to the contact form</ExtLink>],
          ]}
        />
      ),
    }),
  },
  clear: {
    description: "Clear the screen",
    run: () => ({ clear: true }),
  },

  // Hidden commands.
  ls: {
    description: "List files",
    hidden: true,
    run: (args) => ({
      output: (
        <p className="flex flex-wrap gap-x-6">
          {args.includes("-a") ? <span className="text-fg-subtle">.secrets</span> : null}
          {projectSlugs.map((slug) => (
            <span key={slug} className="text-fg">
              {slug}/
            </span>
          ))}
        </p>
      ),
    }),
  },
  cat: {
    description: "Print a file",
    hidden: true,
    run: ([file]) => {
      if (file !== ".secrets") {
        return {
          output: <p className="text-err">cat: {file ?? ""}: No such file or directory</p>,
        };
      }
      return {
        output: (
          <>
            <p className="text-fg-subtle"># things this terminal won&apos;t tell you about</p>
            <Rows
              rows={[
                ["hire", "the best command here"],
                ["sudo", "go on, try it"],
                ["theme", "theme red, or theme indigo"],
                ["exit", "you can always come back"],
                ["ps", "what's running when I'm not coding"],
              ]}
            />
            <p className="mt-2 text-fg-subtle">
              # and a classic: ↑ ↑ ↓ ↓ ← → ← → B A, anywhere on the page
            </p>
          </>
        ),
      };
    },
  },
  hire: {
    description: "Hire Krish",
    hidden: true,
    run: () => ({
      output: (
        <p>
          <span className="text-ok">Excellent choice.</span>
          <Muted> Taking you to the contact form…</Muted>
        </p>
      ),
      effect: { type: "contact" },
    }),
  },
  sudo: {
    description: "Superuser",
    hidden: true,
    run: () => ({
      output: (
        <p className="text-err">
          {profile.name.split(" ")[0].toLowerCase()} is not in the sudoers file. This incident will
          be reported.
        </p>
      ),
    }),
  },
  rm: {
    description: "Remove files",
    hidden: true,
    run: () => ({
      output: (
        <p>
          <span className="text-err">rm: permission denied</span>
          <Muted> · nothing here can break, remember?</Muted>
        </p>
      ),
    }),
  },
  theme: {
    description: "Recolour the hero glow",
    hidden: true,
    run: ([value]) => {
      if (value !== "red" && value !== "indigo") {
        return { output: <p className="text-err">theme: try theme red or theme indigo</p> };
      }
      return {
        output: <p className="text-fg-muted">Glow set to {value}.</p>,
        effect: { type: "theme", value },
      };
    },
  },
  ps: {
    description: "Running processes",
    hidden: true,
    run: () => ({
      output: (
        <>
          <div className="grid grid-cols-[5ch_16ch_1fr] gap-x-3">
            <span className="text-fg-subtle">PID</span>
            <span className="text-fg-subtle">COMMAND</span>
            <span className="text-fg-subtle">STATUS</span>
            <span className="text-fg">1</span>
            <span className="text-fg">daydream</span>
            <span className="text-fg-muted">always running</span>
            <span className="text-fg">204</span>
            <span className="text-fg">football</span>
            <span className="text-fg-muted">playing, whenever I can</span>
            <span className="text-fg">311</span>
            <span className="text-fg">the-mentalist</span>
            <span className="text-fg-muted">comfort show</span>
            <span className="text-fg">412</span>
            <span className="text-fg">dan-brown</span>
            <span className="text-fg-muted">reading</span>
          </div>
          <p className="mt-2 text-fg-subtle"># try killing pid 1</p>
        </>
      ),
    }),
  },
  kill: {
    description: "Stop a process",
    hidden: true,
    run: ([target]) => {
      if (target === "1" || target === "daydream") {
        return {
          output: (
            <p>
              <span className="text-err">kill: daydream: Operation not permitted</span>
              <Muted> · it&apos;s where I find my peace</Muted>
            </p>
          ),
        };
      }
      return { output: <p className="text-err">kill: {target ?? ""}: no such process</p> };
    },
  },
  exit: {
    description: "Close the terminal",
    hidden: true,
    run: () => ({ output: <p className="text-fg-subtle">logout</p>, effect: { type: "close" } }),
  },
};

const aliases: Record<string, string> = { "?": "help", logout: "exit" };

export function runCommand(input: string): CommandResult {
  const [rawName, ...args] = input.trim().split(/\s+/);
  const name = rawName.toLowerCase();
  const command = commands[aliases[name] ?? name];

  if (!command) {
    return {
      output: (
        <p>
          <span className="text-err">command not found: {rawName}</span>
          <Muted> · type </Muted>help
        </p>
      ),
    };
  }
  return command.run(args);
}

/** Completion candidates for the current input, or [] when nothing matches. */
export function complete(input: string): string[] {
  const [first = "", second, ...rest] = input.trimStart().split(/\s+/);
  if (rest.length) return [];

  if (second === undefined) {
    return Object.entries(commands)
      .filter(([name, cmd]) => !cmd.hidden && name.startsWith(first.toLowerCase()))
      .map(([name]) => name);
  }
  if (first.toLowerCase() === "open") {
    return projectSlugs
      .filter((s) => s.startsWith(second.toLowerCase()))
      .map((s) => `open ${s}`);
  }
  return [];
}
