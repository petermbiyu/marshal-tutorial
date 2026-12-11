import { AdminGetCourses } from "@/app/data/admin/admin-get-courses";
import React from "react";
import AdminCourseCard from "./admin-course-card";

const AdminLoadCourses = async () => {
  const data = await AdminGetCourses();
  return (
    <div
      className={
        "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7"
      }
    >
      {data.map((course) => (
        <AdminCourseCard key={course.id} data={course} />
      ))}
    </div>
  );
};

export default AdminLoadCourses;
