import { Suspense } from "react";
import VerifyRequest from "./_components/VerifyRequest";

const page = () => {
  return (
    <div>
      <Suspense fallback={<>Loading...</>}>
        <VerifyRequest />
      </Suspense>
    </div>
  );
};

export default page;
