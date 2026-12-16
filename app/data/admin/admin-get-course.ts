import { prisma } from "@/lib/prisma";
import { RequireAdmin } from "./require-admin";
import { notFound } from "next/navigation";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3 } from "@/lib/S3Client";
export async function GetAdminCourse(courseId: string) {
  await RequireAdmin();
  const data = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      title: true,
      slug: true,
      smallDescription: true,
      description: true,
      fileKey: true,
      price: true,
      duration: true,
      level: true,
      category: true,
      status: true,
      chapter: {
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            select: {
              id: true,
              title: true,
              description: true,
              thumbnailUrlKey: true,
              position: true,
              videoUrlKey: true,
            },
          },
        },
      },
    },
  });

  if (!data) {
    return notFound();
  }

  let imageUrl: string | null = null;

  // Sign each course's fileKey on the server

  if (data.fileKey) {
    const command = new GetObjectCommand({
      Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME,
      Key: data.fileKey,
    });

    imageUrl = await getSignedUrl(S3, command, {
      expiresIn: 3600,
    });
  }

  return {
    ...data,
    objectUrl: imageUrl,
  };
}

export type AdminCourseType = Awaited<ReturnType<typeof GetAdminCourse>>;
