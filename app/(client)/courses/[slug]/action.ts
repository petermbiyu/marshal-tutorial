"use server";
import { RequireUser } from "@/app/data/user/require-user";
import arcjet, { fixedWindow } from "@/lib/arcjet";
import { env } from "@/lib/env";
import { paystackRequest } from "@/lib/paystack";
import { prisma } from "@/lib/prisma";
import { apiRes } from "@/lib/types";
import { request } from "@arcjet/next";
import { redirect } from "next/navigation";

const aj = arcjet.withRule(fixedWindow({ mode: "LIVE", window: "1m", max: 5 }));

interface PaystackCustomerResponse {
  status: boolean;
  message: string;
  data: {
    customer_code: string;
    email: string;
    id: number;
  };
}

interface PaystackInitializeResponse {
  status: boolean;
  message: string;
  data: {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function EnrollInCourseAction(
  courseId: string,
): Promise<apiRes | never> {
  const user = await RequireUser();
  let checkoutUrl: string;
  try {
    const req = await request();
    const decision = await aj.protect(req, { fingerprint: user.id });

    if (decision.isDenied()) {
      return {
        status: "error",
        message: "You have been blocked",
      };
    }
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { id: true, title: true, price: true, slug: true },
    });
    if (!course) {
      return {
        status: "error",
        message: "Course not found",
      };
    }
    let paystackCustomerCode: string;

    const userWithPaystack = await prisma.user.findUnique({
      where: { id: user.id },
      select: { paystackCustomerCode: true },
    });

    if (userWithPaystack?.paystackCustomerCode) {
      paystackCustomerCode = userWithPaystack.paystackCustomerCode;
    } else {
      const [firstName = "", ...restName] = (user.name || "").trim().split(" ");
      const lastName = restName.join(" ");

      const customerRes = await paystackRequest<PaystackCustomerResponse>(
        "/customer",
        {
          method: "POST",
          body: JSON.stringify({
            email: user.email,
            first_name: firstName,
            last_name: lastName,
            metadata: {
              userId: user.id,
            },
          }),
        },
      );

      paystackCustomerCode = customerRes.data.customer_code;

      await prisma.user.update({
        where: { id: user.id },
        data: { paystackCustomerCode: paystackCustomerCode },
      });
    }
    const result = await prisma.$transaction(async (tx) => {
      const existingEnrollment = await tx.enrollment.findUnique({
        where: { userId_courseId: { userId: user.id, courseId: courseId } },
        select: { status: true, id: true },
      });
      if (existingEnrollment?.status === "Active") {
        return {
          alreadyEnrolled: true as const,
          message: "you are already enrolled to this course",
        };
      }

      let enrollment;
      if (existingEnrollment) {
        enrollment = await tx.enrollment.update({
          where: { id: existingEnrollment.id },
          data: {
            amount: course.price,
            status: "Pending",
            updatedAt: new Date(),
          },
        });
      } else {
        enrollment = await tx.enrollment.create({
          data: {
            userId: user.id,
            courseId: course.id,
            amount: course.price,
            status: "Pending",
          },
        });
      }

      const checkoutSession = await paystackRequest<PaystackInitializeResponse>(
        "/transaction/initialize",
        {
          method: "POST",
          body: JSON.stringify({
            email: user.email,
            amount: Math.round(course.price * 100),
            currency: "KES",
            callback_url: `${env.BETTER_AUTH_URL}/payment/success`,
            metadata: {
              userId: user.id,
              courseId: course.id,
              enrollmentId: enrollment.id,
              customerCode: paystackCustomerCode,
              cancel_action: `${env.BETTER_AUTH_URL}/payment/cancel`,
            },
          }),
        },
      );

      return {
        alreadyEnrolled: false as const,
        enrollment: enrollment,
        checkoutUrl: checkoutSession.data.authorization_url,
      };
    });

    if (result.alreadyEnrolled) {
      return {
        status: "success",
        message: result.message,
      };
    }

    checkoutUrl = result.checkoutUrl;
  } catch (error) {
    console.error("paystackcode error", error);
    return {
      status: "error",
      message: "Failed to enroll in course",
    };
  }
  redirect(checkoutUrl);
}
