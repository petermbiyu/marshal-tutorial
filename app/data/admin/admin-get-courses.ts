import { prisma } from "@/lib/prisma";
import { RequireAdmin } from "./require-admin";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3 } from "@/lib/S3Client";

export async function AdminGetCourses() {
  const session = await RequireAdmin();
  const data = await prisma.course.findMany({
    where: { userId: session.user.id },
    select: {
      id: true,
      title: true,
      smallDescription: true,
      duration: true,
      level: true,
      status: true,
      price: true,
      fileKey: true,
      slug: true,
    },
    orderBy: { createdAt: "desc" },
  });

  // Sign each course's fileKey on the server
  const coursesWithImages = await Promise.all(
    data.map(async (course) => {
      const command = new GetObjectCommand({
        Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME,
        Key: course.fileKey,
      });

      const imageUrl = await getSignedUrl(S3, command, {
        expiresIn: 3600, // Valid for 1 hour
      });

      return {
        ...course,
        objectUrl: imageUrl,
      };
    }),
  );

  return coursesWithImages;
}

export type AdminCoursesType = Awaited<ReturnType<typeof AdminGetCourses>>[0];
