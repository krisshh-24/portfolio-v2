import { Section } from "@/components/ui/section";
import { education, experience } from "@/content/experience";

export function Experience() {
  const job = experience[0];

  return (
    <Section
      id="experience"
      title={
        <>
          Where I work, <span className="text-fg-muted">and what I work on.</span>
        </>
      }
    >
      <div className="max-w-3xl divide-y divide-line border-y border-line">
        <div className="grid gap-4 py-8 sm:grid-cols-[12rem_1fr] sm:gap-10">
          <div>
            <p className="text-md font-medium text-fg">{job.company}</p>
            <p className="mt-0.5 text-sm text-fg-muted">{job.role}</p>
            <p className="mt-0.5 text-xs text-fg-subtle">Titled {job.title}</p>
          </div>
          <div>
            <p className="text-md text-fg-muted">{job.summary}</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {job.areas.map((area) => (
                <li key={area} className="rounded-md border border-line px-2.5 py-1 text-sm text-fg-muted">
                  {area}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-4 py-8 sm:grid-cols-[12rem_1fr] sm:gap-10">
          <div>
            <p className="text-md font-medium text-fg">Education</p>
            <p className="mt-0.5 text-xs text-fg-subtle tabular-nums">{education.period}</p>
          </div>
          <p className="text-md text-fg-muted">
            {education.degree}, {education.school}
          </p>
        </div>
      </div>
    </Section>
  );
}
