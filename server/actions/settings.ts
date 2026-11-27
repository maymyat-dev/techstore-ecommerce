"use server";

import {
  avatarSchema,
  settingsSchema,
  twoFactorSchema,
} from "@/types/settings-schema";
import { actionClient } from "./safe-action";
import { db } from "@/server";
import { users } from "../schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { auth } from "../auth";

// Update display name
export const updateDisplayName = actionClient
  .schema(settingsSchema)
  .action(async ({ parsedInput: { name } }) => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return { error: "Unauthorized" };
    }

    const [updatedUser] = await db
      .update(users)
      .set({ name })
      .where(eq(users.id, userId))
      .returning({ id: users.id });

    if (!updatedUser) {
      return { error: "User not found" };
    }

    revalidatePath("/dashboard/settings");

    return {
      success: "Name updated successfully",
    };
  });

// Update two-factor authentication
export const twoFactorToggler = actionClient
  .schema(twoFactorSchema)
  .action(async ({ parsedInput: { isTwoFactorEnabled } }) => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return { error: "Unauthorized" };
    }

    const [updatedUser] = await db
      .update(users)
      .set({ isTwoFactorEnabled })
      .where(eq(users.id, userId))
      .returning({ id: users.id });

    if (!updatedUser) {
      return { error: "User not found" };
    }

    revalidatePath("/dashboard/settings");

    return {
      success: "Two factor updated successfully",
    };
  });

// Update profile image
export const profileUpdateImage = actionClient
  .schema(avatarSchema)
  .action(async ({ parsedInput: { image } }) => {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
      return { error: "Unauthorized" };
    }

    // Temporary debug logs
    console.log("User ID:", userId);
    console.log("New image URL:", image);

    const [updatedUser] = await db
      .update(users)
      .set({ image })
      .where(eq(users.id, userId))
      .returning({
        id: users.id,
        image: users.image,
      });

    if (!updatedUser) {
      return { error: "User not found" };
    }

    console.log("Updated user:", updatedUser);

    revalidatePath("/dashboard/settings");

    return {
      success: "Profile image updated",
      image: updatedUser.image,
    };
  });
