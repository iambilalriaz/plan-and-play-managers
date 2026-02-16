import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { checkSubscription } from "@/lib/subscriptionCheck";

/**
 * GET /api/subscription
 * Returns current subscription status for the logged-in manager.
 * Auto-transitions status based on dates.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { status, subscription } = await checkSubscription(
      session.user.managerId
    );

    if (!subscription) {
      return Response.json({ status: "suspended", plan: null });
    }

    // Calculate days remaining
    const now = new Date();
    const endDate = new Date(subscription.endDate);
    const daysRemaining = Math.max(
      0,
      Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
    );

    return Response.json({
      status,
      plan: subscription.plan,
      startDate: subscription.startDate,
      endDate: subscription.endDate,
      daysRemaining,
      amount: subscription.amount,
      gracePeriodDays: subscription.gracePeriodDays,
    });
  } catch (error) {
    console.error("GET /api/subscription error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
