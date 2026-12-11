import { buttonVariants } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Logo from "@/public/vercel.svg";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="w-full relative min-h-svh items-center flex justify-center">
      <Link
        href={"/"}
        className={buttonVariants({
          className: "absolute top-4 left-4 py-4 px-3",
        })}
      >
        <ArrowLeft size={5} />
        Back
      </Link>
      <div className="flex w-full max-w-md flex-col gap-6 text-[1rem]">
        <Link
          href={"/"}
          className="flex items-center gap-2 self-center font-medium text-xl"
        >
          <Image src={Logo} alt="logo" width={25} height={25} />
          Marshal LMS.
        </Link>

        {children}
        <div className="text-center text-balance text-xs text-muted-foreground">
          By clicking continue, you agree to our{" "}
          <span className="hover:text-primary hover:underline">
            Terms of Service
          </span>{" "}
          and{" "}
          <span className="hover:text-primary hover:underline">
            Privacy Plicy
          </span>
        </div>
      </div>
    </div>
  );
}
