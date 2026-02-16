import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { checkSubscription } from "@/lib/subscriptionCheck";
import pusher from "@/lib/pusher";

/**
 * POST /api/pusher/auth
 * Authenticates private Pusher channel subscriptions.
 * Verifies the requesting user is the manager of the arena channel.
 */
export async function POST(request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { status } = await checkSubscription(session.user.managerId);
    if (status === "suspended") {
      return Response.json(
        { error: "Subscription suspended", redirect: "/dues" },
        { status: 403 }
      );
    }

    const body = await request.text();
    const params = new URLSearchParams(body);
    const socketId = params.get("socket_id");
    const channel = params.get("channel_name");

    // Validate that the channel matches the manager's arena
    const expectedChannel = `private-arena-${session.user.arenaId}`;
    if (channel !== expectedChannel) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }

    const authResponse = pusher.authorizeChannel(socketId, channel);
    return Response.json(authResponse);
  } catch (error) {
    console.error("POST /api/pusher/auth error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
