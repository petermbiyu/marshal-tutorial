"use client";

import { Suspense } from "react";
import DeleteCourse from "./_compnents/delete-course";
import { Loader2 } from "lucide-react";

const page = () => {
  return (
    <div className="max-w-xl mx-auto w-full">
      <Suspense
        fallback={
          <>
            <Loader2 className="size-4 animate-spin mr-2" />
            Loading...
          </>
        }
      >
        <DeleteCourse />
      </Suspense>
    </div>
  );
};

export default page;
