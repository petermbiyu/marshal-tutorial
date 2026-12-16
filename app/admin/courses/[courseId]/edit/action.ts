"use server";
import { RequireAdmin } from "@/app/data/admin/require-admin";
import arcjet, { detectBot, fixedWindow } from "@/lib/arcjet";
import { prisma } from "@/lib/prisma";
import { apiRes } from "@/lib/types";
import {
  courseSchema,
  courseSchemaType,
  updateCourseStructureSchema,
  updateCourseStructureInput,
  chapterCreateSchemaType,
  chapterCreateSchema,
  createLessonSchemaType,
  createLessonSchema,
} from "@/lib/zodSchema";
import { request } from "@arcjet/next";
import { revalidatePath } from "next/cache";

const aj = arcjet
  .withRule(
    detectBot({
      mode: "LIVE",
      allow: [],
    }),
  )
  .withRule(
    fixedWindow({
      mode: "LIVE",
      window: "1m",
      max: 5,
    }),
  );

export async function EditCourse(
  data: courseSchemaType,
  courseId: string,
): Promise<apiRes> {
  const session = await RequireAdmin();

  try {
    const req = await request();
    const decision = await aj.protect(req, {
      fingerprint: session.user.id,
    });
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return {
          status: "error",
          message: "Blocked due to rate limiting",
        };
      }
      if (decision.reason.isBot()) {
        return {
          status: "error",
          message: "Blocked due to Bot suspicion. Contact support",
        };
      }
    }
    const result = courseSchema.safeParse(data);
    if (!result.success) {
      return {
        status: "error",
        message: "Invalid data",
      };
    }
    await prisma.course.update({
      where: { id: courseId, userId: session.user.id },
      data: {
        ...result.data,
      },
    });
    return {
      status: "success",
      message: "Course updated successfully",
    };
  } catch (error) {
    return {
      status: "error",
      message: "Something went wrong",
    };
  }
}

export async function UpdateCourseStructure(
  input: updateCourseStructureInput,
): Promise<apiRes> {
  // validate payload
  const validation = updateCourseStructureSchema.safeParse(input);
  if (!validation.success) {
    console.error("validation failed", validation.error.flatten());
    return {
      status: "error",
      message: "Invalid course update payload",
    };
  }
  const { courseId, chapters } = validation.data;

  // only the course owner or admin can edit
  const session = await RequireAdmin();
  if (!session?.user?.id) {
    return {
      status: "error",
      message: "Unauthorised",
    };
  }

  const req = await request();
  const decision = await aj.protect(req, {
    fingerprint: session.user.id,
  });

  if (decision.isDenied()) {
    if (decision.reason.isBot()) {
      return {
        status: "error",
        message: "Blocked due to bot suspicion. Contact support",
      };
    }
    if (decision.reason.isRateLimit()) {
      return {
        status: "error",
        message: "Too many attempts.",
      };
    }
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, userId: true },
  });

  if (!course) {
    return {
      status: "error",
      message: "Course not found",
    };
  }

  if (course.userId !== session?.user?.id && session?.user?.role !== "admin") {
    return {
      status: "error",
      message: "Not authorised",
    };
  }

  // sanity check: every id in this payload must belong to this course

  const chapterIds = chapters.map((chapter) => chapter.id);
  const lessonIds = chapters.flatMap((chapter) =>
    chapter.lessons.map((lesson) => lesson.id),
  );

  const [existingChapters, existingLessons] = await Promise.all([
    prisma.chapter.findMany({
      where: { id: { in: chapterIds }, courseId },
      select: { id: true },
    }),
    prisma.lesson.findMany({
      where: { id: { in: lessonIds }, chapter: { courseId } },
      select: { id: true },
    }),
  ]);

  const existingChaptersIds = new Set(existingChapters.map((c) => c.id));
  const existingLessonsIds = new Set(existingLessons.map((l) => l.id));

  if (existingChaptersIds.size !== chapterIds.length) {
    return {
      status: "error",
      message: "One or more chapters do not belong to this course",
    };
  }
  if (existingLessonsIds.size !== lessonIds.length) {
    return {
      status: "error",
      message: "One or more leesons do not belong to this course",
    };
  }
  //  apply in a single transaction

  try {
    await prisma.$transaction(async (tx) => {
      for (const chapter of chapters) {
        await tx.chapter.update({
          where: { id: chapter.id },
          data: { position: chapter.position },
        });

        for (const lesson of chapter.lessons) {
          await tx.lesson.update({
            where: { id: lesson.id },
            data: {
              position: lesson.position,
            },
          });
        }
      }
    });
  } catch (error) {
    console.error("error updating course structure", error);
    return {
      status: "error",
      message: "error updating course structure",
    };
  }

  revalidatePath(`/admin/courses/${courseId}/edit`);

  return {
    status: "success",
    message: "Course structure update successfull",
  };
}

export async function CreateChapter(
  values: chapterCreateSchemaType,
): Promise<apiRes> {
  await RequireAdmin();
  try {
    const result = chapterCreateSchema.safeParse(values);
    if (!result.success) {
      return {
        status: "error",
        message: "Invalid data",
      };
    }
    const { name, courseId } = result.data;

    await prisma.$transaction(async (tx) => {
      const maxPos = await tx.chapter.findFirst({
        where: { courseId: courseId },
        select: { position: true },
        orderBy: { position: "desc" },
      });
      await tx.chapter.create({
        data: {
          title: name,
          courseId: courseId,
          position: (maxPos?.position ?? -1) + 1,
        },
      });
    });

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Chapter created successfully",
    };
  } catch (error: unknown) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Something went wrong",
    };
  }
}

export async function CreateLesson(
  values: createLessonSchemaType,
): Promise<apiRes> {
  try {
    const validation = createLessonSchema.safeParse(values);
    if (!validation.success) {
      return {
        status: "error",
        message: "Invalid payload",
      };
    }
    const {
      name,
      description,
      videoUrlKey,
      thumbnailUrlKey,
      chapterId,
      courseId,
    } = validation.data;

    await prisma.$transaction(async (tx) => {
      const maxPos = await tx.lesson.findFirst({
        where: { chapterId: chapterId },
        select: { position: true },
        orderBy: { position: "desc" },
      });

      await tx.lesson.create({
        data: {
          title: name,
          description: description,
          videoUrlKey: videoUrlKey,
          thumbnailUrlKey: thumbnailUrlKey,
          chapterId: chapterId,
          position: (maxPos?.position ?? -1) + 1,
        },
      });
    });
    revalidatePath(`/admin/courses/${courseId}/edit`);

    return {
      status: "success",
      message: "Lesson created successfully",
    };
  } catch (error) {
    return {
      status: "error",
      message: "Failed to create lesson",
    };
  }
}

export async function DeleteLesson({
  chapterId,
  courseId,
  lessonId,
}: {
  chapterId: string;
  courseId: string;
  lessonId: string;
}): Promise<apiRes> {
  await RequireAdmin();
  try {
    const chapterWithLessons = await prisma.chapter.findUnique({
      where: { id: chapterId },
      select: {
        lessons: {
          orderBy: { position: "asc" },
          select: { id: true, position: true },
        },
      },
    });
    if (!chapterWithLessons) {
      return {
        status: "error",
        message: "Chapter not found",
      };
    }
    const lessons = chapterWithLessons.lessons;
    const lessonToDelete = lessons.find((lesson) => lesson.id === lessonId);
    if (!lessonToDelete) {
      return {
        status: "error",
        message: "Lesson not found",
      };
    }

    const remainingLessons = lessons.filter((lesson) => lesson.id !== lessonId);
    const updates = remainingLessons.map((lesson, index) => {
      return prisma.lesson.update({
        where: { id: lesson.id },
        data: { position: index },
      });
    });
    await prisma.$transaction([
      ...updates,
      prisma.lesson.delete({ where: { id: lessonId, chapterId: chapterId } }),
    ]);

    revalidatePath(`/admin/courses/${courseId}/edit`);
    return {
      status: "success",
      message: "Lesson Deleted Successfully",
    };
  } catch (error: unknown) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to delete lesson",
    };
  }
}

export async function DeleteChapter({
  chapterId,
  courseId,
}: {
  chapterId: string;
  courseId: string;
}): Promise<apiRes> {
  await RequireAdmin();
  try {
    const courseWithChapter = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        chapter: {
          orderBy: { position: "asc" },
          select: { id: true, position: true },
        },
      },
    });
    if (!courseWithChapter) {
      return {
        status: "error",
        message: "Course not found",
      };
    }
    const chapters = courseWithChapter.chapter;
    const chapterToDelete = chapters.find(
      (chapter) => chapter.id === chapterId,
    );
    if (!chapterToDelete) {
      return {
        status: "error",
        message: "Chapter not found",
      };
    }

    const remainingChapters = chapters.filter(
      (chapter) => chapter.id !== chapterId,
    );
    const updates = remainingChapters.map((chapter, index) => {
      return prisma.chapter.update({
        where: { id: chapter.id },
        data: { position: index },
      });
    });
    await prisma.$transaction([
      ...updates,
      prisma.chapter.delete({ where: { id: chapterId, courseId: courseId } }),
    ]);

    revalidatePath(`/admin/courses/${courseId}/edit`);
    return {
      status: "success",
      message: "Chapter Deleted Successfully",
    };
  } catch (error: unknown) {
    return {
      status: "error",
      message:
        error instanceof Error ? error.message : "Failed to delete Chapter",
    };
  }
}
