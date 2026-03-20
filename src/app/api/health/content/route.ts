import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/../convex/_generated/api";

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  if (!convexUrl) {
    return NextResponse.json({ ok: false, error: "NEXT_PUBLIC_CONVEX_URL missing" }, { status: 500 });
  }

  const convex = new ConvexHttpClient(convexUrl);

  const [services, team, gallery, testimonials, blogs] = await Promise.all([
    convex.query(api.services.list, { activeOnly: true }),
    convex.query(api.team.list, { activeOnly: true }),
    convex.query(api.gallery.list, {}),
    convex.query(api.testimonials.list, { approvedOnly: true }),
    convex.query(api.blogPosts.list, { publishedOnly: true }),
  ]);

  const counts = {
    services: services.length,
    team: team.length,
    gallery: gallery.length,
    testimonials: testimonials.length,
    blogs: blogs.length,
  };

  const missing = Object.entries(counts)
    .filter(([, count]) => count === 0)
    .map(([k]) => k);

  return NextResponse.json({
    ok: missing.length === 0,
    counts,
    missing,
  });
}
