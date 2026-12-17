import { GetAllCourses } from "@/app/data/course/get-all-courses";
import PublicCourseCard from "./public-course-card";

const LoadAllCourses = async () => {
  const courses = await GetAllCourses();
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {courses.map((course) => (
        <PublicCourseCard key={course.id} data={course} />
      ))}
    </div>
  );
};

export default LoadAllCourses;
