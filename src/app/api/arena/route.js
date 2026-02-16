import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { checkSubscription } from "@/lib/subscriptionCheck";
import Arena from "@/models/Arena";

/**
 * GET /api/arena
 * Returns the arena for the current manager.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { status } = await checkSubscription(session.user.managerId);
    if (status === "suspended") {
      return Response.json(
        { error: "Subscription suspended", redirect: "/dues" },
        { status: 403 }
      );
    }

    if (!session.user.arenaId) {
      return Response.json({ error: "No arena found" }, { status: 404 });
    }

    const arena = await Arena.findById(session.user.arenaId);
    if (!arena) {
      return Response.json({ error: "Arena not found" }, { status: 404 });
    }

    return Response.json({ arena });
  } catch (error) {
    console.error("GET /api/arena error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
