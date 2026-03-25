"use client";
import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useConvexAuth, useMutation } from "convex/react";
import { api } from "@/../convex/_generated/api";

export default function UserSync() {
  const { user, isSignedIn } = useUser();
  const { isAuthenticated: isConvexAuthenticated } = useConvexAuth();
  const upsert = useMutation(api.users.upsert);
  const synced = useRef(false);

  useEffect(() => {
    if (!isSignedIn || !user || !isConvexAuthenticated || synced.current) return;
    synced.current = true;
    upsert({
      clerkId: user.id,
      email: user.primaryEmailAddress?.emailAddress ?? "",
      name: user.fullName ?? user.firstName ?? "Customer",
      avatarUrl: user.imageUrl ?? undefined,
    }).catch(() => {
      synced.current = false;
    });
  }, [isSignedIn, isConvexAuthenticated, user, upsert]);

  return null;
}
