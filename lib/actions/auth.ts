"use server";

import { db } from "@/lib/db";
import { users, CHARACTER_CLASSES, type CharacterClass } from "@/lib/db/schema";
import { hash } from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { auth } from "@/lib/auth/config";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  characterClass: z.enum(CHARACTER_CLASSES, {
    message: "Please select a valid class",
  }),
});

export async function registerUser(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const characterClass = formData.get("characterClass") as string;

  const validation = registerSchema.safeParse({
    name,
    email,
    password,
    characterClass,
  });

  if (!validation.success) {
    return {
      success: false,
      error: validation.error.issues[0].message,
    };
  }

  try {
    const existingUser = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    if (existingUser) {
      return {
        success: false,
        error: "An account with this email already exists",
      };
    }

    const passwordHash = await hash(password, 12);

    await db.insert(users).values({
      id: uuidv4(),
      name,
      email,
      passwordHash,
      characterClass: validation.data.characterClass,
    });

    return { success: true };
  } catch {
    return {
      success: false,
      error: "Something went wrong. Please try again.",
    };
  }
}

export async function getCurrentUserProfile(): Promise<{
  id: string;
  name: string;
  email: string;
  characterClass: CharacterClass;
  gold: number;
} | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: {
      id: true,
      name: true,
      email: true,
      characterClass: true,
      gold: true,
    },
  });

  return user || null;
}

export async function getUserCharacterClass(
  userId: string
): Promise<CharacterClass | null> {
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: { characterClass: true },
  });
  return user?.characterClass || null;
}
