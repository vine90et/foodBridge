import mongoose from "mongoose";
const schema = new mongoose.Schema(
  {
    donor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: {
      type: String,
      enum: ["Cooked Meals", "Raw Ingredients", "Bakery", "Packaged"],
      required: true,
    },
    dietary: {
      type: String,
      enum: ["Veg", "Non-Veg", "Vegan"],
      required: true,
    },
    quantity: { type: Number, required: true, min: 0.1 },
    unit: { type: String, enum: ["servings", "kg"], default: "servings" },
    preparedAt: { type: Date, default: Date.now },
    deadline: { type: Date, required: true },
    address: { type: String, required: true },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "Available",
        "Claimed",
        "Picked Up",
        "Completed",
        "Expired",
        "Cancelled",
      ],
      default: "Available",
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  { timestamps: true },
);
schema.index({ deadline: 1, status: 1 });
export default mongoose.model("FoodListing", schema);
