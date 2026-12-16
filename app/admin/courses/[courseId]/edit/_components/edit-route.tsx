import { GetAdminCourse } from "@/app/data/admin/admin-get-course";
import { Params } from "../page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import EditCourseForm from "./edit-course-form";
import EditCourseStructure from "./edit-course-structure";
const EditRoute = async ({ params }: { params: Params }) => {
  const { courseId } = await params;
  const data = await GetAdminCourse(courseId);
  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">
        Edit Course: <span className="text-primary">{data.title}</span>
      </h1>
      <Tabs defaultValue={""} className={"w-full"}>
        <TabsList className={"grid grid-cols-2 gap-x-1 w-full"}>
          <TabsTrigger value={"basic-info"}>Basic Info</TabsTrigger>
          <TabsTrigger value={"course-structure"}>Course Structure</TabsTrigger>
        </TabsList>
        <TabsContent value={"basic-info"}>
          <Card>
            <CardHeader>
              <CardTitle>Basic Info</CardTitle>
              <CardDescription>
                Edit badic information about the course
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EditCourseForm data={data} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value={"course-structure"}>
          <Card>
            <CardHeader>
              <CardTitle>Course Structure</CardTitle>
              <CardDescription>
                Here you can update your course structure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EditCourseStructure data={data} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EditRoute;
