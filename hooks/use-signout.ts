"use client";

import { authClient } from "@/lib/auth-client";
import { useTransition } from "react";
import { toast } from "@/components/ui/toast";
import { useRouter } from "next/navigation";

export function useSignOut() {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSignout = () => {
    startTransition(async () => {
      await authClient.signOut({
        fetchOptions: {
          onSuccess: () => {
            router.push("/");
            toast.add({
              type: "success",
              description: "Signed out successfully",
            });
          },
          onError: () => {
            toast.add({
              type: "error",
              description: "Failed to signout",
            });
          },
        },
      });
    });
  };
  return handleSignout;
}
