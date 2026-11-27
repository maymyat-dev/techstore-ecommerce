import z from "zod";

export const settingsSchema = z.object({
  name: z.string().trim().min(3, {
    message: "Name must be at least 3 characters long",
  }),
});

export const twoFactorSchema = z.object({
  isTwoFactorEnabled: z.boolean(),
});

export const avatarSchema = z.object({
  image: z.string().url({
    message: "Please enter a valid image URL",
  }),
});
