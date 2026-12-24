import ChartAreaStats from "@/components/sidebar/chart-area-stats";
import { SectionCards } from "@/components/sidebar/section-cards";
import { buttonVariants } from "@/components/ui/button";
import Link from "next/link";
import { Suspense } from "react";
import RenderRecentCourses from "./_components/render-recent-courses";
const page = () => {
  return (
    <div>
      <Suspense fallback={<>loading...</>}>
        <SectionCards />
        <div className="py-4">
          <ChartAreaStats />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Recent Courses</h2>
            <Link
              className={buttonVariants({ variant: "outline" })}
              href={"/admin/courses"}
            >
              View all Courses
            </Link>
          </div>
          <div>
            <RenderRecentCourses />
          </div>
        </div>
      </Suspense>
    </div>
  );
};

export default page;
