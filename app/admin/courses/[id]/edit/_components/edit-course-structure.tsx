"use client";

import { useState, useTransition, type ComponentProps } from "react";
import { DragDropProvider } from "@dnd-kit/react";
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

  const persist = (nextItems: typeof items) => {
    startTransition(async () => {
      const res = await UpdateCourseStructure({
        courseId: data.id,
        chapters: nextItems.map((chapter, chapterIndex) => ({
          id: chapter.id,
          position: chapterIndex + 1,
          lessons: chapter.lessons.map((lesson, lessonIndex) => ({
            id: lesson.id,
            position: lessonIndex + 1,
          })),
        })),
      });

      if (res.status == "success") {
        toast.add({ type: "success", description: "Order saved successfully" });
      } else {
        toast.add({ type: "error", description: "Error saving order" });
      }
    });
  };

  // const handleDragOver: DragOverHandler = (event) => {
  //   const { source } = event.operation;
  //   if (!source || source.type === "chapter") return;

  //   setItems((prevItems) => {
  //     const record = Object.fromEntries(
  //       prevItems.map((c) => [c.id, c.lessons]),
  //     );
  //     const updatedRecord = move(record, event);

  //     return prevItems.map((c) => ({
  //       ...c,
  //       lessons: updatedRecord[c.id] ?? c.lessons,
  //     }));
  //   });
  // };

  const handleDragEnd: DragEndHandler = (event) => {
    if (event.canceled) return;
    const { source } = event.operation;
    if (!source) return;

    let nextItems = items;

    // reorder chapter
    if (source.type === "chapter") {
      nextItems = move(items, event);
      // setItems((prev) => move(prev, event));
      return;
    }

    // reorder lessons
    if (String(source.type).startsWith("lesson-")) {
      const chapterId = String(source.type).replace("lesson-", "");

      // setItems((prev) =>
      //   prev.map((chapter) =>
      //     chapter.id === chapterId
      //       ? { ...chapter, lessons: move(chapter.lessons, event) }
      //       : chapter,
      //   ),
      // );
      nextItems = items.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, lessons: move(chapter.lessons, event) }
          : chapter,
      );
    }

    if (nextItems !== items) {
      setItems(nextItems);
      persist(nextItems);
    }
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
                      <Button variant="outline" size="icon">
                        <Trash2 className="size-4" />
                      </Button>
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
                                <Button variant="outline" size="icon">
                                  <Trash2 className="size-4" />
                                </Button>
                              </div>
                            )}
                          </SortableItem>
                        ))}
                        <div className="pt-2">
                          <Button className="w-full" variant="outline">
                            Create New Lesson
                          </Button>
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
