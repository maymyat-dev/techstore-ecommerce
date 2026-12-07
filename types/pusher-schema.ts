import { z } from "zod";

export const pusherServerSchema = z.object({
  appId: z.string().min(1),
  key: z.string().min(1),
  secret: z.string().min(1),
  cluster: z.string().min(1),
});

export const pusherClientSchema = z.object({
  key: z.string().min(1),
  cluster: z.string().min(1),
});

export const pusherAuthSchema = z.object({
  socketId: z.string().regex(/^[0-9]+\.[0-9]+$/),
  channel: z.string().min(1),
});