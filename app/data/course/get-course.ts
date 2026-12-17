import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { S3 } from "@/lib/S3Client";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { notFound } from "next/navigation";

export async function GetCourse(slug: string) {
  const course = await prisma.course.findUnique({
    where: { slug: slug },
    select: {
      id: true,
      title: true,
      description: true,
      smallDescription: true,
      fileKey: true,
      price: true,
      duration: true,
      level: true,
      category: true,
      chapter: {
        select: {
          id: true,
          title: true,
          lessons: {
            select: {
              id: true,
              title: true,
            },
            orderBy: { position: "asc" },
          },
        },
        orderBy: { position: "asc" },
      },
    },
  });

  if (!course) {
    return notFound();
  }

  const command = new GetObjectCommand({
    Bucket: env.NEXT_PUBLIC_S3_BUCKET_NAME,
    Key: course.fileKey,
  });
  const imageUrl = await getSignedUrl(S3, command, { expiresIn: 3600 });

  const courseWithImage = { ...course, objectUrl: imageUrl };

  return courseWithImage;
}

export type IndividualCourseType = Awaited<ReturnType<typeof GetCourse>>;
