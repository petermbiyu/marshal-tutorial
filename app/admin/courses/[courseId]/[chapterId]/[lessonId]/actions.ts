"use server";

import { RequireAdmin } from "@/app/data/admin/require-admin";
import { prisma } from "@/lib/prisma";
import { apiRes } from "@/lib/types";
import { lessonSchema, lessonSchemaType } from "@/lib/zodSchema";

export async function UpdateLessons(
  values: lessonSchemaType,
  lessonId: string,
): Promise<apiRes> {
  await RequireAdmin();

  try {
    const results = lessonSchema.safeParse(values);
    if (!results.success) {
      return {
        status: "error",
        message: "invalid data",
      };
    }
    const { name, description, videoUrlKey, thumbnailUrlKey } = results.data;

    await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title: name,
        description: description,
        videoUrlKey: videoUrlKey,
        thumbnailUrlKey: thumbnailUrlKey,
      },
    });
    return {
      status: "success",
      message: "course updated successfully",
    };
  } catch (error: unknown) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to updated lesson ",
    };
  }
}
