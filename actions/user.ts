"use server";

import { auth, signIn } from "@/auth";
import { db } from "@/drizzle/db";
import { teacherTable, usersTable } from "@/drizzle/schema";
import { signUpSchema, CompleteProfileSchema } from "@/lib/zod";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { cache } from "react";
import z from "zod";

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
export type RegisterState = {
  errors?: {
    username?: string[];
    email?: string[];
    password?: string[];
    role?: string[];
  };
  message?: string;
};

export const register = async (
  _prevState: RegisterState,
  formData: FormData,
): Promise<RegisterState> => {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  const { username, password, role } = parsed.data;
  const email = parsed.data.email.trim().toLowerCase();

  const [existingUser] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.email, email));

  if (existingUser) {
    return {
      errors: { email: ["An account with this email already exists."] },
    };
  }

  const hashedPassword = await hash(password, 10);

  try {
    await db.insert(usersTable).values({
      email,
      username,
      role,
      password: hashedPassword,
    });
  } catch (error) {
    console.error("Registration insert failed:", error);
    return { message: "Something went wrong. Please try again." };
  }

  try {
    await signIn("credentials", { email, password, redirect: false });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login");
    }
    throw error;
  }

  redirect(role === "Teacher" ? "/complete-profile" : "/");
};

export const login = async (formData: FormData) => {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", {
      email,
      password,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      console.log(error);
      redirect(`/login`);
    }
  }
  redirect("/");
};

export const getUsers = async () => {
  const users = await db.select().from(usersTable);
  console.log("getting all users from database", users);

  return users;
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

export const getCurrentUser = cache(async () => {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  const user = await db.query.usersTable.findFirst({
    where: { id: session.user.id },
  });

  return user ?? null;
});

export const getUserById = cache(async (id: string) => {
  const user = await db.query.usersTable.findFirst({
    where: { id },
  });
  return user ?? null;
});
