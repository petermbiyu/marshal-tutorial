import { AdminGetCourses } from "@/app/data/admin/admin-get-courses";
import AdminCourseCard from "./admin-course-card";
import EmptyState from "@/components/general/empty-state";

const AdminLoadCourses = async () => {
  const data = await AdminGetCourses();
  return (
    <>
      {data.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="Create a new course to get started"
          buttonText="Create Course"
          href="/admin/courses/create"
        />
      ) : (
        <div
          className={
            "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-7"
          }
        >
          {data.map((course) => (
            <AdminCourseCard key={course.id} data={course} />
          ))}
        </div>
      )}
    </>
  );
};

export default AdminLoadCourses;
