import { AdminGetRecentCourses } from "@/app/data/admin/admin-get-recent-courses";
import EmptyState from "@/components/general/empty-state";
import React from "react";
import AdminCourseCard from "../courses/_components/admin-course-card";

const RenderRecentCourses = async () => {
  const data = await AdminGetRecentCourses();

  if (data.length === 0) {
    return (
      <EmptyState
        buttonText="Create new course"
        description="You don't have any course. Create some to see them here"
        title="You don't have any course yet"
        href="/admin/courses/create"
      />
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {data.map((course) => (
        <AdminCourseCard key={course.id} data={course} />
      ))}
    </div>
  );
};

export default RenderRecentCourses;
