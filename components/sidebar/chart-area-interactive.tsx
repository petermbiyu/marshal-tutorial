"use client";

import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import React from "react";

export const description = "An interactive area chart";

const dummyEnrollmentStats = [
  { date: "2026-12-24", enrollments: 13 },
  { date: "2026-12-23", enrollments: 10 },
  { date: "2026-12-22", enrollments: 11 },
  { date: "2026-12-21", enrollments: 8 },
  { date: "2026-12-20", enrollments: 15 },
  { date: "2026-11-29", enrollments: 12 },
  { date: "2026-11-25", enrollments: 14 },
  { date: "2026-11-24", enrollments: 2 },
  { date: "2026-11-23", enrollments: 3 },
  { date: "2026-11-21", enrollments: 5 },
  { date: "2026-10-09", enrollments: 1 },
  { date: "2026-10-10", enrollments: 9 },
  { date: "2026-10-11", enrollments: 10 },
  { date: "2026-10-13", enrollments: 15 },
  { date: "2026-10-15", enrollments: 20 },
  { date: "2026-09-01", enrollments: 22 },
  { date: "2026-09-03", enrollments: 14 },
  { date: "2026-09-05", enrollments: 17 },
  { date: "2026-09-10", enrollments: 10 },
  { date: "2026-09-13", enrollments: 10 },
  { date: "2026-08-15", enrollments: 1 },
  { date: "2026-08-17", enrollments: 2 },
  { date: "2026-08-19", enrollments: 3 },
  { date: "2026-08-25", enrollments: 5 },
  { date: "2026-08-29", enrollments: 7 },
  { date: "2026-07-06", enrollments: 7 },
  { date: "2026-07-07", enrollments: 8 },
  { date: "2026-07-09", enrollments: 16 },
  { date: "2026-07-10", enrollments: 18 },
  { date: "2026-07-15", enrollments: 7 },
];

interface ChartAreaInteractiveProps {
  data: { date: string; enrollments: number }[];
}

const chartConfig = {
  enrollments: {
    label: "Enrollments",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

export function ChartAreaInteractive({ data }: ChartAreaInteractiveProps) {
  const totalEnrollments = React.useMemo(
    () => data.reduce((acc, curr) => acc + curr.enrollments, 0),
    [data],
  );
  return (
    <Card className="@container/card">
      <CardHeader>
        <CardTitle>Total Enrollment</CardTitle>
        <CardDescription>
          <span className="hidden @[540px]/card:block">
            Total Enrollment for the last 30 days: {totalEnrollments}
          </span>
          <span className="@[540px]/card:hidden">
            Last 30 days: {totalEnrollments}
          </span>
        </CardDescription>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-5">
        <ChartContainer config={chartConfig} className="aspect-auto h-62.5">
          <BarChart data={data} margin={{ left: 12, right: 12 }}>
            <CartesianGrid vertical={false} />{" "}
            <XAxis
              dataKey={"date"}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={"preserveStartEnd"}
              tickFormatter={(value) => {
                const data = new Date(value);
                return data.toLocaleDateString("en-Us", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  className="w-37.5"
                  labelFormatter={(value) => {
                    const data = new Date(value);
                    return data.toLocaleDateString("en-Us", {
                      month: "short",
                      day: "numeric",
                    });
                  }}
                />
              }
            />
            <Bar dataKey={"enrollments"} fill="var(--color-enrollments)" />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
