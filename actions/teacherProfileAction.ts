"use server";
import {
  CompleteProfileSchema,
  UpdateAvatarSchema,
  UpdateBioSchema,
  UpdateExperienceSchema,
  UpdateIntoSchema,
  UpdateTeachingSchema,
} from "@/lib/zod";
import z from "zod";
import { db } from "@/drizzle/db";
import { teacherTable, usersTable } from "@/drizzle/schema";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getCurrentUser } from "./userAction";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm/sql";

export type CompleteProfileState = {
  errors?: {
    subject?: string[];
    price30?: string[];
    price60?: string[];
    resume?: string[];
    video?: string[];
    workExp?: string[];
  };
  message?: string;
};

export const completeProfile = async (
  userId: string,
  _prevState: CompleteProfileState,
  formData: FormData,
): Promise<CompleteProfileState> => {
  const parsed = CompleteProfileSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }
  const session = await auth();

  if (!session?.user) {
    return { message: "Not logged in" };
  }

  const { subject, price30, price60, resume, video, workExp } = parsed.data;

  const existingProfile = await db.query.teacherTable.findFirst({
    where: { userId },
  });

  if (existingProfile) {
    return { message: "You've already completed your profile." };
  }

  try {
    await db.insert(teacherTable).values({
      userId,
      subject,
      price30: String(price30),
      price60: String(price60),
      resume,
      video,
      workExp,
    });
  } catch (error) {
    console.error("Completing profile failed:", error);
    return { message: "Something went wrong. Please try again." };
  }

  redirect(`/profile/${userId}`);
};

export const updateBio = async (userId: string, formData: FormData) => {
  const parsed = UpdateBioSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    console.error("Invalid bio:", parsed.error);
    return;
  }

  const user = await getCurrentUser();

  if (!user || user.id !== userId) {
    console.error("Unauthorized bio update attempt");
    return;
  }

  try {
    await db
      .update(usersTable)
      .set({ bio: parsed.data.bio })
      .where(eq(usersTable.id, userId));
    revalidatePath(`/profile/${userId}`);
  } catch (error) {
    console.error("Updating bio failed:", error);
  }
};

export const updateAvatar = async (userId: string, url: string) => {
  const parsed = UpdateAvatarSchema.safeParse({ profilePic: url });

  if (!parsed.success) {
    console.error("Invalid avatar:", parsed.error);
    return;
  }

  const user = await getCurrentUser();

  if (!user || user.id !== userId) {
    console.error("Unauthorized bio update attempt");
    return;
  }

  try {
    await db
      .update(usersTable)
      .set({ profilePic: parsed.data.profilePic })
      .where(eq(usersTable.id, userId));
    revalidatePath(`/profile/${userId}`);
  } catch (error) {
    console.error("Updating avatar failed:", error);
  }
};

export const updateIntro = async (userId: string, url: string) => {
  const parsed = UpdateIntoSchema.safeParse({ video: url });

  if (!parsed.success) {
    console.error("Invalid intro:", parsed.error);
    return;
  }

  const user = await getCurrentUser();

  if (!user || user.id !== userId) {
    console.error("Unauthorized bio update attempt");
    return;
  }

  try {
    await db
      .update(teacherTable)
      .set({ video: parsed.data.video })
      .where(eq(teacherTable.userId, userId));
    revalidatePath(`/profile/${userId}`);
  } catch (error) {
    console.error("Updating intro failed:", error);
  }
};
export const updateTeachingInfo = async (
  userId: string,
  formData: FormData,
) => {
  const parsed = UpdateTeachingSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    console.error("Invalid teaching data:", parsed.error);
    return;
  }

  const { price30, price60, subject } = parsed.data;
  const user = await getCurrentUser();

  if (!user || user.id !== userId) {
    console.error("Unauthorized bio update attempt");
    return;
  }

  try {
    await db
      .update(teacherTable)
      .set({ subject, price30: String(price30), price60: String(price60) })
      .where(eq(teacherTable.userId, userId));
    revalidatePath(`/profile/${userId}`);
  } catch (error) {
    console.error("Updating teaching info failed:", error);
  }
};

export const updateExperience = async (userId: string, formData: FormData) => {
  const parsed = UpdateExperienceSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    console.error("Invalid experience:", parsed.error);
    return;
  }

  const { resume, workExp } = parsed.data;
  const user = await getCurrentUser();

  if (!user || user.id !== userId) {
    console.error("Unauthorized bio update attempt");
    return;
  }

  try {
    await db
      .update(teacherTable)
      .set({ resume, workExp })
      .where(eq(teacherTable.userId, userId));
    revalidatePath(`/profile/${userId}`);
  } catch (error) {
    console.error("Updating experience failed:", error);
  }
};
