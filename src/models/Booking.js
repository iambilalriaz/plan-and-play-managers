import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    arenaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Arena",
      required: true,
    },
    customerName: { type: String, required: true },
    phone: { type: String, default: "" },
    date: { type: String, required: true }, // "YYYY-MM-DD"
    startTime: { type: String, required: true }, // "HH:mm"
    endTime: { type: String, required: true }, // "HH:mm"
    netNumber: { type: Number, required: true },
    status: {
      type: String,
      enum: ["NEW", "ACCEPTED", "REJECTED", "CANCELLED"],
      default: "NEW",
    },
    bookingSource: {
      type: String,
      enum: ["APP", "MANUAL"],
      default: "APP",
    },
    paymentStatus: { type: String, default: "PENDING" },
    notes: { type: String, default: "" },
    comments: { type: String, default: "" },
  },
  { timestamps: true }
);

// Compound index for conflict detection and efficient calendar queries
BookingSchema.index({ arenaId: 1, date: 1, startTime: 1, netNumber: 1 });
// Index for date-range calendar queries
BookingSchema.index({ arenaId: 1, date: 1 });

export default mongoose.models.Booking ||
  mongoose.model("Booking", BookingSchema);
