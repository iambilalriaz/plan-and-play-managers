import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { checkSubscription } from "@/lib/subscriptionCheck";
import Booking from "@/models/Booking";
import mongoose from "mongoose";

/**
 * GET /api/dashboard
 * Returns dashboard metrics for the manager's arena.
 * Query params: startDate, endDate (defaults to last 30 days).
 */
export async function GET(request) {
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

    const { searchParams } = new URL(request.url);
    const now = new Date();

    // Default: last 30 days
    const endDate =
      searchParams.get("endDate") ||
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const startDateDefault = new Date(now);
    startDateDefault.setDate(startDateDefault.getDate() - 30);
    const startDate =
      searchParams.get("startDate") ||
      `${startDateDefault.getFullYear()}-${String(startDateDefault.getMonth() + 1).padStart(2, "0")}-${String(startDateDefault.getDate()).padStart(2, "0")}`;

    const arenaId = new mongoose.Types.ObjectId(session.user.arenaId);

    const baseMatch = {
      arenaId,
      date: { $gte: startDate, $lte: endDate },
    };

    // Summary metrics
    const [summary] = await Booking.aggregate([
      { $match: baseMatch },
      {
        $group: {
          _id: null,
          totalBookings: { $sum: 1 },
          acceptedBookings: {
            $sum: { $cond: [{ $eq: ["$status", "ACCEPTED"] }, 1, 0] },
          },
          rejectedBookings: {
            $sum: { $cond: [{ $eq: ["$status", "REJECTED"] }, 1, 0] },
          },
          cancelledBookings: {
            $sum: { $cond: [{ $eq: ["$status", "CANCELLED"] }, 1, 0] },
          },
          manualBookings: {
            $sum: { $cond: [{ $eq: ["$bookingSource", "MANUAL"] }, 1, 0] },
          },
          appBookings: {
            $sum: { $cond: [{ $eq: ["$bookingSource", "APP"] }, 1, 0] },
          },
        },
      },
    ]);

    // Daily bookings (for bar chart)
    const dailyBookings = await Booking.aggregate([
      {
        $match: {
          ...baseMatch,
          status: { $in: ["ACCEPTED"] },
        },
      },
      {
        $group: {
          _id: "$date",
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          date: "$_id",
          count: 1,
          _id: 0,
        },
      },
    ]);

    // Peak hours
    const peakHours = await Booking.aggregate([
      {
        $match: {
          ...baseMatch,
          status: "ACCEPTED",
        },
      },
      {
        $group: {
          _id: "$startTime",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 3 },
    ]);

    const total = summary?.totalBookings || 0;
    const cancelled = (summary?.cancelledBookings || 0) + (summary?.rejectedBookings || 0);

    return Response.json({
      summary: {
        totalBookings: total,
        acceptedBookings: summary?.acceptedBookings || 0,
        cancellationRate: total > 0 ? ((cancelled / total) * 100).toFixed(1) : 0,
        manualBookings: summary?.manualBookings || 0,
        appBookings: summary?.appBookings || 0,
      },
      dailyBookings,
      peakHours: peakHours.map((p) => ({ time: p._id, count: p.count })),
    });
  } catch (error) {
    console.error("GET /api/dashboard error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
