"use client";
import { Button } from "@/components/ui/button";
import { FaGithub } from "react-icons/fa";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";
import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

const Login = () => {
  const [isGithubPending, startGithubTransition] = useTransition();
  const [isEmailPending, startEmailTransition] = useTransition();
  const [email, setEmail] = useState("");
  const router = useRouter();

  const socialProviderSignIn = async () => {
    startGithubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: "/",
        fetchOptions: {
          onSuccess: () => {
            toast.add({
              type: "success",
              title: "Success",
              description: "Signed in with Github",
            });
          },
          onError: (error) => {
            toast.add({
              type: "error",
              title: "error",
              description: `Failed to signin with Github: ${error}`,
            });
          },
        },
      });
    });
  };

  const signInWithEmail = () => {
    startEmailTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email: email,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.add({ type: "success", description: "Email sent" });
            router.push(`/verify-request?email=${email}`);
          },
          onError: () => {
            toast.add({ type: "error", description: "Error sending email" });
          },
        },
      });
    });
  };
  return (
    <Card className="px-2 py-4">
      <CardHeader className="flex items-center flex-col justify-center">
        <CardTitle className="text-2xl">Welcome Back!</CardTitle>
        <CardDescription className="text-[1rem]">
          Sign in to access your account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          variant={"outline"}
          className="text-md w-full py-5"
          onClick={socialProviderSignIn}
          disabled={isGithubPending}
        >
          {isGithubPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              <span>Loading...</span>
            </>
          ) : (
            <>
              <FaGithub />
              Sign in with Github
            </>
          )}
        </Button>
        <div className="relative mt-2 text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:item-center after:border-t after:border-border">
          <span className="relative z-10 bg-card px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
        <div className="grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="abc@example.com"
              className="py-5"
            />
          </div>
          <Button
            className={"py-5"}
            onClick={signInWithEmail}
            disabled={isEmailPending}
          >
            {isEmailPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Sending OTP</span>
              </>
            ) : (
              <>Continue with Email</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default Login;
