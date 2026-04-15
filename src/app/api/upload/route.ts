import { NextRequest, NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { createPresignedUpload } from "@/lib/aws/s3";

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

  const body = await request.json();
  const { filename, contentType, folder } = body as {
    filename?: string;
    contentType?: string;
    folder?: string;
  };

  if (!filename || !contentType || !folder) {
    return NextResponse.json(
      { error: "Missing filename, contentType, or folder" },
      { status: 400 }
    );
  }

  if (!ALLOWED_TYPES.includes(contentType)) {
    return NextResponse.json(
      { error: `Invalid content type. Allowed: ${ALLOWED_TYPES.join(", ")}` },
      { status: 400 }
    );
  }

  if (!ALLOWED_FOLDERS.includes(folder as (typeof ALLOWED_FOLDERS)[number])) {
    return NextResponse.json(
      { error: `Invalid folder. Allowed: ${ALLOWED_FOLDERS.join(", ")}` },
      { status: 400 }
    );
  }

  try {
    const result = await createPresignedUpload({
      folder: folder as (typeof ALLOWED_FOLDERS)[number],
      filename,
      contentType,
      maxSizeBytes: MAX_SIZE,
    });

    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to create upload URL",
        detail: error instanceof Error ? error.message : "Unknown upload signer error",
      },
      { status: 500 }
    );
  }
}
