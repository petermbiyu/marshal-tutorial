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
