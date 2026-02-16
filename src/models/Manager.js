import mongoose from "mongoose";

const ManagerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: "" },
    googleId: { type: String, required: true, unique: true },
    image: { type: String }, // Google profile picture URL
    arenaId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Arena",
      default: null,
    },
    onboarded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.models.Manager ||
  mongoose.model("Manager", ManagerSchema);
