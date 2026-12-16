import { z } from "zod";

export const courseLevel = ["Beginner", "Intermediate", "Advance"] as const;
export const courseStatus = ["Draft", "Published", "Archived"] as const;
export const courseCategory = [
  "Development",
  "Business",
  "IT & Software",
  "Design",
  "Health & Fitness",
  "Personal Development",
  "Marketing",
  "Teaching & Academics",
  "Music",
  "Finance",
] as const;

export const courseSchema = z.object({
  title: z
    .string()
    .min(3, { message: "Title must be at least be 3 characters" })
    .max(100, { message: "Title cannot exceed 100 characters" }),
  description: z
    .string()
    .min(3, { message: "Description must be at least be 3 characters" }),
  fileKey: z.string().min(1, { message: "File is required" }),
  price: z.coerce
    .number()
    .min(1, { message: "Price must be a positive number" }),
  duration: z.coerce
    .number()
    .min(1, { message: "Duration must be at least be 1 hour" })
    .max(500, { message: "Duration cannot exceed 500 hours" }),
  level: z.enum(courseLevel, { message: "Level is required" }),
  category: z.enum(courseCategory, { message: "Category is required" }),
  smallDescription: z
    .string()
    .min(3, { message: "Small decription must be at least be 3 characters" })
    .max(100, { message: "Small description cannot exceed 100 characters" }),
  slug: z.string().min(3, { message: "Slug must be at least be 3 characters" }),
  status: z.enum(courseStatus, { message: "Status is required" }),
});
export type courseSchemaType = z.infer<typeof courseSchema>;

// course reorder stucture
export const lessonOrderSchema = z.object({
  id: z.string().min(1),
  position: z.number().int(),
});

export const chapterOrderSchema = z.object({
  id: z.string().min(1),
  position: z.number().int(),
  lessons: z.array(lessonOrderSchema),
});

export const updateCourseStructureSchema = z.object({
  courseId: z.string().min(1),
  chapters: z.array(chapterOrderSchema).min(1),
});

export type updateCourseStructureInput = z.infer<
  typeof updateCourseStructureSchema
>;

// chapter creation schema
export const chapterCreateSchema = z.object({
  name: z.string().min(3, { message: "Name cannot be less than 3 characters" }),
  courseId: z.uuid({ message: "Invalid course ID" }),
});

export type chapterCreateSchemaType = z.infer<typeof chapterCreateSchema>;

// lesson creation schema

export const createLessonSchema = z.object({
  name: z.string().min(1, { message: "Name cannot be less than 3 characters" }),
  courseId: z.uuid({ message: "Invalid Course Id" }),
  chapterId: z.uuid({ message: "Invalid chapter Id" }),
  description: z.string().optional(),
  thumbnailUrlKey: z.string().optional(),
  videoUrlKey: z.string().optional(),
});

export type createLessonSchemaType = z.infer<typeof createLessonSchema>;

// lesson edit schema
export const lessonSchema = createLessonSchema.extend({
  id: z.uuid({ message: "Invalid lesson ID" }),
});

export type lessonSchemaType = z.infer<typeof lessonSchema>;
