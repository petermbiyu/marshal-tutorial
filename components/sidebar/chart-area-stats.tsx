import { AdminGetEnrollmentStats } from "@/app/data/admin/admin-get-enrollment-stats";
import React from "react";
import { ChartAreaInteractive } from "./chart-area-interactive";

const ChartAreaStats = async () => {
  const enrollmentData = await AdminGetEnrollmentStats();
  return (
    <>
      <ChartAreaInteractive data={enrollmentData} />
    </>
  );
};

export default ChartAreaStats;
