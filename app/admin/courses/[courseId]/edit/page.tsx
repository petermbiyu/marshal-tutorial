import { Suspense } from "react";
import EditRoute from "./_components/edit-route";

export type Params = Promise<{ courseId: string }>;

const page = async ({ params }: { params: Params }) => {
  return (
    <div>
      <Suspense fallback={<>Loading...</>}>
        {<EditRoute params={params} />}
      </Suspense>
    </div>
  );
};

export default page;
