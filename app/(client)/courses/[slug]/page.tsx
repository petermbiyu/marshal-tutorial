import { Suspense } from "react";
import CourseView from "./_components/course-view";

export type Params = Promise<{ slug: string }>;

const page = ({ params }: { params: Params }) => {
  return (
    <>
      <Suspense fallback={<>Loading...</>}>
        <CourseView params={params} />
      </Suspense>
    </>
  );
};

export default page;
