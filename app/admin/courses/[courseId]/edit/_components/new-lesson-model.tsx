import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { tryCatch } from "@/hooks/try-catch";
import { createLessonSchema, createLessonSchemaType } from "@/lib/zodSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { CreateLesson } from "../action";
import { toast } from "@/components/ui/toast";

const NewLessonModel = ({
  chapterId,
  courseId,
}: {
  chapterId: string;
  courseId: string;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm({
    resolver: zodResolver(createLessonSchema),
    defaultValues: {
      name: "",
      chapterId: chapterId,
      courseId: courseId,
      description: undefined,
      videoUrlKey: undefined,
      thumbnailUrlKey: undefined,
    },
  });

  function onSubmit(values: createLessonSchemaType) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(CreateLesson(values));
      if (error) {
        toast.add({
          type: "error",
          description: "An expected error occurred. Please try again",
        });
        return;
      }
      if (result?.status === "success") {
        toast.add({ type: "success", description: result.message });
        form.reset();
        setIsOpen(false);
      } else if (result?.status === "error") {
        toast.add({ type: "error", description: result.message });
      }
    });
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset();
    }
    setIsOpen(open);
  };
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button variant={"outline"} className={"w-full"}>
            <Plus className="size-4" />
            New Lesson
          </Button>
        }
      />
      <DialogContent className={"sm:max-w-106.25"}>
        <DialogHeader>
          <DialogTitle>Create New Lesson</DialogTitle>
          <DialogDescription>
            What would you like to name your lesson
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            className="space-y-8"
            onSubmit={form.handleSubmit(onSubmit, (error) => {
              console.log(`validation error: ${error}`);
            })}
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Lesson Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>Save Change</>
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default NewLessonModel;
