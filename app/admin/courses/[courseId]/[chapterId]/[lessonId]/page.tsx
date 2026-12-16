import { AdminGetLesson } from "@/app/data/admin/admin-get-lesson";
import React, { Suspense } from "react";
import LessonIdPage from "./_components/lessonId-page";
import { Loader2 } from "lucide-react";

export type Params = Promise<{
  courseId: string;
  chapterId: string;
  lessonId: string;
}>;

const page = ({ params }: { params: Params }) => {
  return (
    <>
      <Suspense
        fallback={
          <>
            <Loader2 className="size-4 animate-spin" /> Loading...
          </>
        }
      >
        <LessonIdPage params={params} />
      </Suspense>
    </>
  );
};

export default page;
