import { Drift } from "@/components/site/drift";
import { Section } from "@/components/ui/section";
import { innerWorld, offTheClock } from "@/content/about";

export function About() {
  return (
    <Section
      id="about"
      title={
        <>
          Off the clock, <span className="text-fg-muted">mostly somewhere in my head.</span>
        </>
      }
    >
      <div className="max-w-3xl">
        <dl className="border-t border-line">
          {offTheClock.map((item) => (
            <div
              key={item.name}
              className="grid gap-1 border-b border-line py-5 sm:grid-cols-[16rem_1fr] sm:gap-8"
            >
              <dt className="text-md font-medium text-fg">{item.name}</dt>
              <dd className="text-md text-fg-muted">{item.line}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 max-w-2xl text-lg leading-relaxed text-fg">{innerWorld.statement}</p>
      </div>
      <Drift targetId="about" />
    </Section>
  );
}
