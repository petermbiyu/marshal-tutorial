import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { S3 } from "@/lib/S3Client";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export async function GetAllCourses() {
  const data = await prisma.course.findMany({
    where: { status: "Published" },
    select: {
      id: true,
      title: true,
      smallDescription: true,
      price: true,
      fileKey: true,
      slug: true,
      level: true,
      duration: true,
      category: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const courseWithImage = await Promise.all(
    data.map(async (course) => {
      const command = new GetObjectCommand({
        Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME,
        Key: course.fileKey,
      });

      const imageUrl = await getSignedUrl(S3, command, { expiresIn: 3600 });
      return { ...course, objectUrl: imageUrl };
    }),
  );

  return courseWithImage;
}

export type PublicCourseType = Awaited<ReturnType<typeof GetAllCourses>>[0];
