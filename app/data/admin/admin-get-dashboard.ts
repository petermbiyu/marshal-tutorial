import { prisma } from "@/lib/prisma";
import { RequireAdmin } from "./require-admin";

export async function AdminGetDashStats() {
  await RequireAdmin();

  const [totalSIgnups, totalCustomers, totalCourses, totalLessons] =
    await Promise.all([
      // total signup
      prisma.user.count(),
      // total customers
      prisma.user.count({ where: { enrollment: { some: {} } } }),
      // total courses
      prisma.course.count(),
      //   total lessons
      prisma.lesson.count(),
    ]);

  return {
    totalCourses,
    totalCustomers,
    totalLessons,
    totalSIgnups,
  };
}
