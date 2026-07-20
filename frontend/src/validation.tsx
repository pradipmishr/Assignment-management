
import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z
    .string()
    .min(1, "username is required"),

  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
});


export const createStudentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rollNo: z.string().min(1, 'Roll number is required'),
  batch: z.string().min(1, 'Batch is required'),
  semester: z.string().min(1, 'Semester is required'),
});

export const updateStudentSchema = createStudentSchema.partial({
  password: true,
});


export const createTeacherSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email'),
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  teacherRole: z.string().min(1, 'Role is required'),
  totalSubjects: z
       .number({ message: 'Total subjects must be a number' }) 
    .min(0, 'Total subjects cannot be negative'),
});

export const updateTeacherSchema = createTeacherSchema.partial({
  password: true,
});




export const submitAssignmentSchema = z.object({
  file: z
    .instanceof(File, { message: "File is required" })
    .refine((file) => file.size > 0, "File cannot be empty")
    .refine(
      (file) => file.size <= 10 * 1024 * 1024,
      "File size must be less than 10MB"
    ),
});

export type SubmitAssignmentForm = z.infer<
  typeof submitAssignmentSchema
>;




// ---------------- Zod Schemas ----------------

// Assignment Upload Schema
export const assignmentSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  dueDate: z
    .string()
    .refine((date) => !isNaN(Date.parse(date)), "Invalid date"),
  file: z.instanceof(File, { message: "File is required" }),
  course: z.string().nonempty("Course is required"),
});

// Assignment Edit Schema
export const editAssignmentSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  file: z.instanceof(File).optional(),
});

// Grade Submission Schema
export const gradeSchema = z.object({
  grade: z.number().min(0, "Grade cannot be negative").max(100, "Grade cannot exceed 100"),
  feedback: z.string().optional(),
});



