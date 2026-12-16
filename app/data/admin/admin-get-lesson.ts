import { prisma } from "@/lib/prisma";
import { RequireAdmin } from "./require-admin";
import { notFound } from "next/navigation";

export const AdminGetLesson = async (lessonId: string) => {
  await RequireAdmin();

  const data = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      title: true,
      videoUrlKey: true,
      thumbnailUrlKey: true,
      description: true,
      position: true,
      id: true,
    },
  });
  if (!data) {
    return notFound();
  }
  return data;
};

export type AdminLessonType = Awaited<ReturnType<typeof AdminGetLesson>>;
