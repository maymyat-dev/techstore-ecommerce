import { pusherClientSchema } from "@/types/pusher-schema";
import Pusher from "pusher-js";

const config = pusherClientSchema.parse({
  key: process.env.NEXT_PUBLIC_PUSHER_KEY,
  cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
});



let pusherClient: Pusher | null = null;

export function getPusherClient() {
    if (pusherClient === null) {
     pusherClient = new Pusher(config.key, {
      cluster: config.cluster,
      channelAuthorization: {
        endpoint: "/api/pusher/auth",
        transport: "ajax",
      },
    });
    }
    return pusherClient;
}