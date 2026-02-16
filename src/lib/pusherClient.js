import PusherClient from "pusher-js";

let pusherClient = null;

/**
 * Get or create the client-side Pusher instance.
 * Singleton to prevent multiple connections.
 */
export function getPusherClient() {
  if (!pusherClient) {
    pusherClient = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER,
      channelAuthorization: {
        endpoint: "/api/pusher/auth",
      },
    });
  }
  return pusherClient;
}
