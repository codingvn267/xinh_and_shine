import fs from "node:fs";
import path from "node:path";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";

const envLocalPath = path.resolve(process.cwd(), ".env.local");
if (fs.existsSync(envLocalPath)) {
  const raw = fs.readFileSync(envLocalPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx <= 0) continue;
    const k = trimmed.slice(0, idx).trim();
    let v = trimmed.slice(idx + 1).trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    if (!(k in process.env)) process.env[k] = v;
  }
}

const url = process.env.NEXT_PUBLIC_CONVEX_URL;
if (!url) {
  console.error("NEXT_PUBLIC_CONVEX_URL is missing");
  process.exit(2);
}

const convex = new ConvexHttpClient(url);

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

console.log("Content counts:", counts);

const required = ["services", "team", "gallery"];
const missing = required.filter((k) => counts[k] === 0);

if (missing.length) {
  console.error(`Missing required content: ${missing.join(", ")}`);
  process.exit(1);
}

console.log("Content verification passed.");
