"use server";
import { RequireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/prisma";
import { apiRes } from "@/lib/types";
import { revalidatePath } from "next/cache";

export async function DeleteLesson(courseId: string): Promise<apiRes> {
  await RequireAdmin();
  try {
    await prisma.course.delete({
      where: { id: courseId },
    });

    revalidatePath(`/admin/courses`);
    return {
      status: "success",
      message: "Course deleted successfully",
    };
  } catch (error: unknown) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to delete course!",
    };
  }
}
