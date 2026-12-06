import { Card } from "@/components/ui/card";

export function StepList({ steps }: { steps: { actor: string; text: string }[] }) {
  return (
    <Card className="max-w-3xl px-4 py-5 md:px-6">
      <ol className="relative space-y-5 before:absolute before:top-3 before:bottom-3 before:left-[0.6875rem] before:w-px before:bg-line-strong">
        {steps.map((step, i) => (
          <li key={step.actor} className="relative flex gap-4">
            <span className="relative grid size-6 shrink-0 place-items-center rounded-full border border-line-strong bg-surface-1 font-mono text-2xs text-fg-muted tabular-nums">
              {i + 1}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className="text-sm font-medium text-fg">{step.actor}</p>
              <p className="mt-0.5 text-sm text-fg-muted">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
