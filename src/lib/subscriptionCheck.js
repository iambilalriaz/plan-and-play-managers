import Subscription from "@/models/Subscription";
import { connectDB } from "@/lib/db";

/**
 * Check and auto-transition subscription status based on dates.
 * Returns { status, subscription } where status is "active" | "grace" | "suspended".
 */
export async function checkSubscription(managerId) {
  await connectDB();
  const sub = await Subscription.findOne({ managerId });

  if (!sub) return { status: "suspended", subscription: null };

  const now = new Date();

  // Active → Grace: subscription end date has passed
  if (sub.status === "active" && now > sub.endDate) {
    sub.status = "grace";
    await sub.save();
  }

  // Grace → Suspended: grace period has also passed
  if (sub.status === "grace") {
    const graceEnd = new Date(sub.endDate);
    graceEnd.setDate(graceEnd.getDate() + sub.gracePeriodDays);

    if (now > graceEnd) {
      sub.status = "suspended";
      await sub.save();
    }
  }

  return { status: sub.status, subscription: sub };
}
