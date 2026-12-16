import { AdminGetLesson } from "@/app/data/admin/admin-get-lesson";
import { Params } from "../page";
import LessonForm from "./lesson-form";

const LessonIdPage = async ({ params }: { params: Params }) => {
  const { lessonId, chapterId, courseId } = await params;
  const lesson = await AdminGetLesson(lessonId);
  return (
    <div>
      <LessonForm chapterId={chapterId} courseId={courseId} data={lesson} />
    </div>
  );
};

export default LessonIdPage;
