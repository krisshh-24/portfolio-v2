import { HeroStage } from "@/components/hero/hero-stage";
import { ButtonLink } from "@/components/ui/button";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";

export function Hero() {
  const job = experience[0];

  return (
    <HeroStage>
      <h1 id="hero-heading" className="max-w-3xl text-display font-semibold text-fg">
        I build web apps and the systems that ship them.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-fg/80">
        I&apos;m {profile.name.split(" ")[0]}, a {job.role.toLowerCase()} at {job.company}. Scroll for
        my work, or ask the terminal: try <span className="font-mono text-fg">help</span>.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/#work" variant="primary">
          See my work
        </ButtonLink>
        <ButtonLink href="/#contact" variant="secondary">
          Get in touch
        </ButtonLink>
      </div>
    </HeroStage>
  );
}
