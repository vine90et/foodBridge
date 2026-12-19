import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    message: { type: String, required: true },
    type: { type: String, default: "info" },
    read: { type: Boolean, default: false },
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "FoodListing" },
  },
  { timestamps: true },
);
export default mongoose.model("Notification", schema);
