import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    listing: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FoodListing",
      required: true,
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    otp: { type: String, required: true },
    status: {
      type: String,
      enum: ["Pending", "Approved", "Picked Up", "Completed", "Rejected"],
      default: "Pending",
    },
  },
  { timestamps: true },
);
export default mongoose.model("Claim", schema);
