import mongoose from "mongoose";

const ArenaSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: {
      lat: { type: Number },
      lng: { type: Number },
      googleLink: { type: String },
    },
    address: { type: String, required: true },
    images: [{ type: String }], // Up to 5 image URLs
    ownerName: { type: String, required: true },
    ownerPhone: { type: String },
    ownerEmail: { type: String, required: true },
    nets: { type: Number, required: true, min: 1 },
    openingTime: { type: String, required: true }, // "HH:mm" 24h format
    closingTime: { type: String, required: true }, // "HH:mm" 24h format
    crossesMidnight: { type: Boolean, default: false },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Manager",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Arena || mongoose.model("Arena", ArenaSchema);
