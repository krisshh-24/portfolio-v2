import { Capabilities } from "@/components/sections/capabilities";
import { Hero } from "@/components/sections/hero";
import { Section } from "@/components/ui/section";

// Section order and anchors are final; section contents land phase by phase.
export default function Home() {
  return (
    <>
      <Hero />
      <Capabilities />
      <Section id="work" index="02" label="Selected work" title="Projects" />
      <Section id="experience" index="03" label="Experience" title="Where I work" />
      <Section id="stack" index="04" label="Stack" title="Tools I reach for" />
      <Section id="contact" index="05" label="Contact" title="Get in touch" />
    </>
  );
}
