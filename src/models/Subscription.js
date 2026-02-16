import mongoose from "mongoose";

const SubscriptionSchema = new mongoose.Schema(
  {
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
      required: true,
      unique: true,
    },
    plan: { type: String, default: "trial" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    gracePeriodDays: { type: Number, default: 7 },
    status: {
      type: String,
      enum: ["active", "grace", "suspended"],
      default: "active",
    },
    amount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.Subscription ||
  mongoose.model("Subscription", SubscriptionSchema);
