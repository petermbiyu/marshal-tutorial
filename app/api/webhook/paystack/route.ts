import crypto from "crypto";
import { env } from "@/lib/env";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { NextRequest } from "next/server";

interface PaystackChargeSuccessEnvent {
  event: string;
  data: {
    id: number;
    status: string;
    reference: string;
    amount: number;
    customer: {
      id: number;
      email: string;
      customer_code: string;
    };
    metadata?: {
      userId?: string;
      courseId?: string;
      enrollmentId?: string;
    };
  };
}

export async function POST(req: NextRequest) {
  const body = await req.text();
  const headList = await headers();
  const signature = headList.get("x-paystack-signature");

  if (!signature) {
    return new Response("missing signature", { status: 400 });
  }

  //   verify the request comes come paystack
  const hash = crypto
    .createHmac("sha512", env.PAYSTACK_SECRET_KEY)
    .update(body)
    .digest("hex");
  if (hash !== signature) {
    return new Response("invalid signature", { status: 400 });
  }

  const event: PaystackChargeSuccessEnvent = JSON.parse(body);

  if (event.event !== "charge.success") {
    // Acknowledge other events so Paystack doesn't treat them as failed deliveries
    // (a route handler returning undefined makes Next.js respond with a 500).
    return new Response(null, { status: 200 });
  }

  const transaction = event.data;
  const courseId = transaction.metadata?.courseId;
  const enrollmentId = transaction.metadata?.enrollmentId;
  const userId = transaction.metadata?.userId;
  const customerCode = transaction.customer.customer_code;

  if (!courseId || !enrollmentId) {
    return new Response("Missing course and enrollment ids in metadata", {
      status: 400,
    });
  }

  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId } })
    : await prisma.user.findUnique({
        where: { paystackCustomerCode: customerCode },
      });

  if (!user) {
    return new Response("user not found", { status: 404 });
  }

  await prisma.enrollment.update({
    where: { id: enrollmentId },
    data: {
      amount: Math.round(transaction.amount / 100),
      status: "Active",
    },
  });

  return new Response(null, { status: 200 });
}
