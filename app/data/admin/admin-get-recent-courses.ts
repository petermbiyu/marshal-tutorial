import { prisma } from "@/lib/prisma";
import { RequireAdmin } from "./require-admin";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { env } from "@/lib/env";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { S3 } from "@/lib/S3Client";

export async function AdminGetRecentCourses() {
  await RequireAdmin();
  const courseData = await prisma.course.findMany({
    orderBy: { createdAt: "desc" },
    take: 2,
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
  });

  const data = await Promise.all(
    courseData.map(async (course) => {
      let objectUrl = "";

      if (course.fileKey) {
        const command = new GetObjectCommand({
          Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME,
          Key: course.fileKey,
        });

        objectUrl = await getSignedUrl(S3, command, { expiresIn: 3600 });
      }

      return {
        ...course,
        objectUrl,
      };
    }),
  );

  return data;
}
