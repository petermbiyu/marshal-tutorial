"use client";
import { Button } from "@/components/ui/button";
import { tryCatch } from "@/hooks/try-catch";
import React, { useTransition } from "react";
import { EnrollInCourseAction } from "../action";
import { toast } from "@/components/ui/toast";
import { Loader2 } from "lucide-react";

function isRedirectError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof error.digest === "string" &&
    error.digest.startsWith("NEXT_REDIRECT")
  );
}

const EnrollButton = ({ courseId }: { courseId: string }) => {
  const [isPending, startTransition] = useTransition();
  const onSubmit = () => {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        EnrollInCourseAction(courseId),
      );

      if (error) {
        // redirect() rejects the action promise on the client after Next.js has
        // already started the navigation, so it is not a real failure.
        if (isRedirectError(error)) return;

        toast.add({ type: "error", description: "Something went wrong" });
        return;
      }

      toast.add({
        type: result.status === "success" ? "success" : "error",
        description: result.message,
      });
    });
  };
  return (
    <Button className={"w-full"} onClick={onSubmit} disabled={isPending}>
      {isPending ? (
        <>
          <Loader2 className="size-4 mr-2 animate-spin" />
          Enrolling...
        </>
      ) : (
        <>Enroll Now!</>
      )}
    </Button>
  );
};

export default EnrollButton;
