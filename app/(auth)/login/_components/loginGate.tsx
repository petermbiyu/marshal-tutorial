import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Login from "./login";

const LoginGate = async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  if (session) {
    return redirect("/");
  }
  return (
    <div>
      <Login />
    </div>
  );
};

export default LoginGate;
