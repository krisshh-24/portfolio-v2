import Link from "next/link";
import { profile } from "@/content/profile";

export function Logo() {
  return (
    <Link
      href="/"
      className="group -mx-1.5 flex items-center gap-2.5 rounded-md px-1.5 py-1 text-md font-medium text-fg"
    >
      <span
        aria-hidden
        className="grid size-6 place-items-center rounded-[6px] border border-line-bright bg-surface-2 font-mono text-[10px] font-semibold tracking-tight text-fg transition-colors duration-(--duration-fast) group-hover:border-fg-subtle"
      >
        {profile.initials}
      </span>
      <span>{profile.name}</span>
    </Link>
  );
}
