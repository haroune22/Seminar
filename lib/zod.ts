import { teacherSubjects } from "@/drizzle/schema";
import * as z from "zod";

export const signInSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z
    .string("Password is required")
    .min(1, "Password is required")
    .max(72, "Password is too long"),
});

export const signUpSchema = z.object({
  email: z.email("Please enter a valid email address."),
  username: z
    .string("Username is required")
    .trim()
    .min(2, "Username must be at least 2 characters")
    .max(50, "Username must be at most 50 characters"),
  password: z
    .string("Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password must be at most 72 characters"),
  role: z.enum(["Student", "Teacher"]),
});

export const CompleteProfileSchema = z.object({
  subject: z.enum(teacherSubjects.enumValues, "Choose one subject"),
  price30: z.coerce.number().min(0, "Price can not be lower then 0"),
  price60: z.coerce.number().min(0, "Price can not be lower then 0"),
  resume: z.url(),
  video: z.url(),
  workExp: z.string().optional(),
});

export const UpdateBioSchema = z.object({
  bio: z.string("Bio is required").min(2, "Bio must be at least 2 characters"),
});

export const UpdateAvatarSchema = z.object({
  profilePic: z
    .string("profilePic is required")
    .min(1, "profilePic must be at least 1 characters"),
});

export const UpdateIntoSchema = z.object({
  video: z
    .string("Video is required")
    .min(1, "Video must be at least 1 characters"),
});

export const UpdateTeachingSchema = z.object({
  subject: z.enum(teacherSubjects.enumValues, "Choose one subject"),
  price30: z.coerce.number().min(0, "Price can not be lower then 0"),
  price60: z.coerce.number().min(0, "Price can not be lower then 0"),
});

export const UpdateExperienceSchema = z.object({
  resume: z.url("Resume is required"),
  workExp: z.string().optional(),
});

export type SignInData = z.infer<typeof signInSchema>;
export type SignUpData = z.infer<typeof signUpSchema>;
export type completeProfileSchemaData = z.infer<typeof CompleteProfileSchema>;
