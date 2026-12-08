import { projects } from "@/content/projects";
import { profile } from "@/content/profile";
import { ogSize, renderOg } from "@/lib/og";

export const alt = `Project case study by ${profile.name}`;
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find((p) => p.slug === slug);
  return renderOg({
    eyebrow: `Case study · ${profile.name}`,
    title: project?.name ?? profile.name,
    subtitle: project?.tagline ?? profile.summary,
  });
}
