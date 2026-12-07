import "server-only"
import { pusherServerSchema } from "@/types/pusher-schema";
import Pusher from "pusher";

const config = pusherServerSchema.parse({
  appId: process.env.PUSHER_APP_ID,
  key: process.env.NEXT_PUBLIC_PUSHER_KEY,
  secret: process.env.PUSHER_SECRET,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
});


export const pusherServer = new Pusher({
    ...config,
    useTLS: true
});
