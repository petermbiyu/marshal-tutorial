import React, { Suspense } from "react";
import LoadAllCourses from "./_component/get-all-courses";
import LoadingCardSkeleton from "./_component/loading-card-skeleton";

const page = () => {
  return (
    <div className="mt-5">
      <div className="flex flex-col space-y-2 mb-10">
        <h1 className="text-3xl md:text-4xl font-bold tracking-wide">
          Explore courses
        </h1>
        <p className="text-muted-foreground">
          Discover our wide range of courses designed to help you achieve your
          learning goals
        </p>
      </div>
      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, index) => (
              <LoadingCardSkeleton key={index} />
            ))}
          </div>
        }
      >
        <LoadAllCourses />
      </Suspense>
    </div>
  );
};

export default page;
