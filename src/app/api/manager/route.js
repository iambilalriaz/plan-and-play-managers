import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { checkSubscription } from "@/lib/subscriptionCheck";
import Manager from "@/models/Manager";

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
    const manager = await Manager.findById(session.user.managerId);

    if (!manager) {
      return Response.json({ error: "Manager not found" }, { status: 404 });
    }

    return Response.json({ manager });
  } catch (error) {
    console.error("GET /api/manager error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
