import mongoose from "mongoose";
import User from "../models/User.js";
import FoodListing from "../models/FoodListing.js";
import Claim from "../models/Claim.js";
import { notify } from "../utils/notify.js";

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users", error: error.message });
  }
};

export const verifyUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    if (typeof req.body.verified !== "boolean") {
      return res.status(400).json({ message: "'verified' must be a boolean" });
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: { verified: req.body.verified } },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await notify(
      user._id,
      `Your account was ${user.verified ? "verified" : "unverified"}`,
      "verification"
    );

    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to update verification status", error: error.message });
  }
};

export const getAdminSummary = async (req, res) => {
  try {
    const [users, listings, claims, rescued] = await Promise.all([
      User.countDocuments(),
      FoodListing.countDocuments(),
      Claim.countDocuments({ status: "Completed" }),
      FoodListing.find({ status: "Completed" }).select("unit quantity").lean(),
    ]);

    const kg = rescued.reduce(
      (sum, item) => sum + (item.unit === "kg" ? item.quantity : item.quantity * 0.5),
      0
    );

    res.status(200).json({
      users,
      listings,
      claims,
      kg,
      co2: kg * 2.5,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to load admin summary", error: error.message });
  }
};