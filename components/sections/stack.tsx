import { Section } from "@/components/ui/section";
import { stack } from "@/content/stack";

export function Stack() {
  return (
    <Section
      id="stack"
      title={
        <>
          Tools I reach for <span className="text-fg-muted">most days.</span>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
        {stack.map((group) => (
          <div key={group.area} className="border-t border-line pt-5">
            <h3 className="text-sm text-fg-subtle">{group.area}</h3>
            <ul className="mt-4 space-y-2 text-md text-fg" translate="no">
              {group.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
