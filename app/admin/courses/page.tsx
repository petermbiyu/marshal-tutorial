import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

import { Suspense } from "react";
import AdminLoadCourses from "./_components/admin-load-courses";

const page = async () => {
  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold ">Your Courses</h1>
        <Link href="/admin/courses/create" className={buttonVariants()}>
          Create Course
        </Link>
      </div>
      <div>
        <h1>Here you will see all of the courses</h1>
      </div>

      <div>
        <Suspense fallback={<>Loading...</>}>
          <AdminLoadCourses />
        </Suspense>
      </div>
    </>
  );
};

export default page;
