"use client";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { tryCatch } from "@/hooks/try-catch";
import Link from "next/link";
import { useTransition } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { Loader2, Trash2 } from "lucide-react";
import { DeleteLesson } from "../action";

const DeleteCourse = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const onSubmit = () => {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(DeleteLesson(courseId));
      if (error) {
        toast.add({
          type: "error",
          description: "Unable to delete the course!",
        });
        return;
      }
      if (result.status === "success") {
        toast.add({ type: "success", description: result.message });
        router.push("/admin/courses");
      }
      if (result.status === "error") {
        toast.add({ type: "error", description: result.message });
      }
    });
  };
  return (
    <Card className="mt-32">
      <CardHeader>
        <CardTitle>Are you sure you want to delete this course?</CardTitle>
        <CardDescription>This action cannot be undone</CardDescription>
      </CardHeader>
      <CardContent className="flex items-center justify-between">
        <Link
          className={buttonVariants({ variant: "outline" })}
          href={"/admin/courses"}
        >
          Cancel
        </Link>
        <Button variant={"destructive"} onClick={onSubmit} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin mr-2" />
              Deleting...
            </>
          ) : (
            <>
              <Trash2 className="size-4 mr-2" />
              Delete
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
};

export default DeleteCourse;
