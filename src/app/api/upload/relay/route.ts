import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { uploadBufferToS3 } from "@/lib/aws/s3";

export const runtime = "nodejs";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
];

const ALLOWED_FOLDERS = ["gallery", "team", "blog", "services"] as const;
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

export async function POST(request: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const role = (user.publicMetadata as { role?: string })?.role;
  if (role !== "admin" && role !== "staff") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const formData = await request.formData();
  const folder = formData.get("folder");
  const file = formData.get("file");

  if (typeof folder !== "string" || !ALLOWED_FOLDERS.includes(folder as (typeof ALLOWED_FOLDERS)[number])) {
    return NextResponse.json({ error: "Invalid folder" }, { status: 400 });
  }

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json({ error: "Unsupported file type" }, { status: 400 });
  }

  if (file.size > MAX_SIZE) {
    return NextResponse.json({ error: "File must be under 10MB" }, { status: 400 });
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const { publicUrl, key } = await uploadBufferToS3({
      folder: folder as (typeof ALLOWED_FOLDERS)[number],
      filename: file.name,
      contentType: file.type,
      body: Buffer.from(arrayBuffer),
    });

    return NextResponse.json({ publicUrl, key, via: "relay" as const });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to upload image",
        detail: error instanceof Error ? error.message : "Unknown relay upload error",
      },
      { status: 500 }
    );
  }
}
