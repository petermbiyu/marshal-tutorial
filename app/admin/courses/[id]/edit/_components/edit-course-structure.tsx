"use client";

import { useEffect, useState, useTransition, type ComponentProps } from "react";
import { DragDropProvider, DragEndEvent } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { move } from "@dnd-kit/helpers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminCourseType } from "@/app/data/admin/admin-get-course";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  GripVertical,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { UpdateCourseStructure } from "../action";
import { toast } from "@/components/ui/toast";
import NewChapterModel from "./new-chapter-model";
import NewLessonModel from "./new-lesson-model";
import DeleteLesson from "./delete-lesson";
import DeleteChapters from "./delete-chapter";

interface SortableItemProps {
  id: string;
  index: number;
  type: string; // for cross chapter lesson transfer, use - "chapter" | "lesson";
  group?: string;
  accept?: string[]; //("chapter" | "lesson")[];
  children: (handleRef: (element: Element | null) => void) => React.ReactNode;
}

interface iAppProp {
  data: NonNullable<AdminCourseType>;
}

// type DragOverHandler = NonNullable<
//   ComponentProps<typeof DragDropProvider>["onDragOver"]
// >;
type DragEndHandler = NonNullable<
  ComponentProps<typeof DragDropProvider>["onDragEnd"]
>;

function SortableItem({
  id,
  index,
  type,
  group,
  accept,
  children,
}: SortableItemProps) {
  const { ref, handleRef, isDragging } = useSortable({
    id,
    index,
    type,
    group,
    accept,
  });

  return (
    <div
      ref={ref}
      className={`mb-2 rounded-md transition-opacity ${
        isDragging ? "opacity-50" : ""
      }`}
    >
      {children(handleRef)}
    </div>
  );
}

const EditCourseStructure = ({ data }: iAppProp) => {
  const initialItems =
    data.chapter.map((chap) => ({
      id: chap.id,
      title: chap.title,
      order: chap.position,
      isOpen: true,
      lessons: chap.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        order: lesson.position,
      })),
    })) || [];

  const [items, setItems] = useState(initialItems);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setItems((prev) => {
      const updatedItems = data.chapter.map((chap) => ({
        id: chap.id,
        title: chap.title,
        order: chap.position,
        isOpen: prev.find((item) => item.id === chap.id)?.isOpen ?? true,
        lessons: chap.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          order: lesson.position,
        })),
      }));
      return updatedItems;
    });
  }, [data]);

  const persist = (nextItems: typeof items) => {
    startTransition(async () => {
      try {
        const res = await UpdateCourseStructure({
          courseId: data.id,
          chapters: nextItems.map((chapter, chapterIndex) => ({
            id: chapter.id,
            position: chapterIndex,
            lessons: chapter.lessons.map((lesson, lessonIndex) => ({
              id: lesson.id,
              position: lessonIndex,
            })),
          })),
        });

        if (res.status == "success") {
          toast.add({ type: "success", description: res.message });
        } else {
          toast.add({ type: "error", description: res.message });
        }
      } catch (error) {
        toast.add({ type: "error", description: "Network Error" });
      }
    });
  };

  const handleDragEnd: DragEndHandler = (event: DragEndEvent) => {
    if (event.canceled) return;
    const { source } = event.operation;
    if (!source) return;

    let nextItems: typeof items | null = null;

    // reorder chapter
    if (source.type === "chapter") {
      nextItems = move(items, event);
    } else if (String(source.type).startsWith("lesson-")) {
      // reorder lessons
      const chapterId = String(source.type).replace("lesson-", "");
      nextItems = items.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, lessons: move(chapter.lessons, event) }
          : chapter,
      );
    }

    if (!nextItems) return;

    setItems(nextItems);
    persist(nextItems);

    //   success: (result) => {
    //     if (result.status === "success") return result.message;
    //     throw new Error(result.message);
    //   },
    //   error: () => {
    //     setItems(previousItems);
    //     return "Failed to reorder lessons";
    //   },
    // });
  };

  function toggleChapter(chapterId: string) {
    setItems((prev) =>
      prev.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, isOpen: !chapter.isOpen }
          : chapter,
      ),
    );
  }

  return (
    // onDragOver={handleDragOver}
    <DragDropProvider onDragEnd={handleDragEnd}>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between border-b border-border">
          <CardTitle>Chapters</CardTitle>
          <NewChapterModel courseId={data.id} />
        </CardHeader>
        <CardContent className="pt-4">
          {items.map((chapter, chapterIndex) => (
            <SortableItem
              key={chapter.id}
              id={chapter.id}
              index={chapterIndex}
              type="chapter"
              accept={["chapter"]}
            >
              {(chapterHandleRef) => (
                <Card>
                  <Collapsible
                    open={chapter.isOpen}
                    onOpenChange={() => toggleChapter(chapter.id)}
                  >
                    <div className="flex items-center justify-between p-3 border-b border-border">
                      <div className="flex items-center gap-2">
                        <Button
                          ref={chapterHandleRef}
                          size="icon"
                          variant="ghost"
                          className="cursor-grab opacity-60 hover:opacity-100"
                        >
                          <GripVertical className="size-4" />
                        </Button>
                        <CollapsibleTrigger
                          render={
                            <Button
                              size="icon"
                              variant="ghost"
                              className="flex items-center"
                            >
                              {chapter.isOpen ? (
                                <ChevronDown className="size-4" />
                              ) : (
                                <ChevronRight className="size-4" />
                              )}
                            </Button>
                          }
                        />
                        <p className="cursor-pointer hover:text-primary pl-2 font-medium">
                          {chapter.title}
                        </p>
                      </div>
                      {/* <Button variant="outline" size="icon">
                        <Trash2 className="size-4" />
                      </Button> */}
                      <DeleteChapters
                        courseId={data.id}
                        chapterId={chapter.id}
                      />
                    </div>

                    <CollapsibleContent>
                      <div className="p-2">
                        {chapter.lessons.map((lesson, lessonIndex) => (
                          <SortableItem
                            key={lesson.id}
                            id={lesson.id}
                            index={lessonIndex}
                            type={`lesson-${chapter.id}`}
                            // group={chapter.id}
                            accept={[`lesson-${chapter.id}`]}
                          >
                            {(lessonHandleRef) => (
                              <div className="flex items-center justify-between p-2 hover:bg-accent rounded-sm border bg-background">
                                <div className="flex items-center gap-2">
                                  <Button
                                    ref={lessonHandleRef}
                                    variant="ghost"
                                    size="icon"
                                    className="cursor-grab opacity-60 hover:opacity-100"
                                  >
                                    <GripVertical className="size-4" />
                                  </Button>
                                  <FileText className="size-4 text-muted-foreground" />
                                  <Link
                                    href={`/admin/courses/${data.id}/${chapter.id}/${lesson.id}`}
                                    className="text-sm hover:underline"
                                  >
                                    {lesson.title}
                                  </Link>
                                </div>
                                <DeleteLesson
                                  courseId={data.id}
                                  chapterId={chapter.id}
                                  lessonId={lesson.id}
                                />
                                {/* <Button variant="outline" size="icon">
                                  <Trash2 className="size-4" />
                                </Button> */}
                              </div>
                            )}
                          </SortableItem>
                        ))}
                        <div className="pt-2">
                          <NewLessonModel
                            courseId={data.id}
                            chapterId={chapter.id}
                          />
                          {/* <Button className="w-full" variant="outline" onClick={HandleLesson}>
                            Create New Lesson
                          </Button> */}
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </Card>
              )}
            </SortableItem>
          ))}
        </CardContent>
      </Card>
    </DragDropProvider>
  );
};

export default EditCourseStructure;
