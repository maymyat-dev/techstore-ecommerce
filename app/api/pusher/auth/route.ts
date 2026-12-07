import { auth } from "@/server/auth";
import { pusherServer } from "@/server/pusher";
import { db } from "@/server";
import { users } from "@/server/schema";
import { eq } from "drizzle-orm";
import { pusherAuthSchema } from "@/types/pusher-schema";
export async function POST(request: Request) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const existingUser = await db.query.users.findFirst({
      where: eq(users.id, session.user.id),
      columns: {
        role: true,
      },
    });

    if (existingUser?.role !== "admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const formData = await request.formData().catch(() => null);

    if (!formData) {
      return Response.json({ error: "Invalid request body" }, { status: 400 });
      }
      
    const socketId = formData.get("socket_id");
    const channel = formData.get("channel_name");

    const result = pusherAuthSchema.safeParse({ socketId, channel });

    if (!result.success) {
      return Response.json({ error: "Invalid request data" }, { status: 400 });
    }

    const validatedData = result.data;

    if (validatedData.channel !== "private-admin") {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const authResponse = pusherServer.authorizeChannel(
      validatedData.socketId,
      validatedData.channel,
    );
    return Response.json(authResponse);
  } catch (error) {
    console.error("Pusher Auth Error", error);
    return Response.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
