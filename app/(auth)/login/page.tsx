import { Suspense } from "react";
import LoginGate from "./_components/loginGate";

const page = async () => {
  return (
    <Suspense fallback={<>Loading...</>}>
      <LoginGate />
    </Suspense>
  );
};

export default page;
