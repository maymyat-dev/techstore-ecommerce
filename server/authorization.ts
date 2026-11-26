import "server-only";

import { auth } from "@/server/auth";
import { db } from "@/server";
import { users } from "@/server/schema";
import { eq } from "drizzle-orm";

export async function requireAdmin() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.query.users.findFirst({
    where: eq(users.id, session.user.id),
    columns: {
      id: true,
      role: true,
    },
  });

  if (user?.role !== "admin") {
    return null;
  }

  return user;
}
