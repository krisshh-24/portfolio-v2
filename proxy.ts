import { NextResponse, type NextRequest } from "next/server";
import { projectSlugs } from "@/content/projects";

export const config = {
  matcher: "/projects/:slug",
};

// Case-study content renders inside Suspense, which commits a 200 before the
// page could call notFound(). Reject unknown slugs here so they get a real 404.
export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split("/")[2];
  if (!projectSlugs.includes(slug)) {
    return NextResponse.rewrite(new URL("/404", request.url));
  }
}
