import { ReactNode } from "react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const allowlist = (process.env.ADMIN_CLERK_USER_IDS || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

  const isDev = process.env.NODE_ENV !== "production";
  if (!isDev && (allowlist.length === 0 || !allowlist.includes(userId))) {
    redirect("/");
  }

  return <>{children}</>;
}
