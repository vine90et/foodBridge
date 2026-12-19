import mongoose from "mongoose";
import FoodListing from "../models/FoodListing.js";
import Claim from "../models/Claim.js";
import { notify } from "../utils/notify.js";

export const createClaim = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate listing ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        // Find listing
        const item = await FoodListing.findById(id);

        if (!item || item.status !== "Available" || item.deadline <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "Listing is no longer available"
            });
        }

        // Prevent donor from claiming own listing
        if (item.donor.equals(req.user._id)) {
            return res.status(400).json({
                success: false,
                message: "You cannot claim your own listing"
            });
        }

        // Prevent duplicate active claims
        const existingClaim = await Claim.findOne({
            listing: item._id,
            receiver: req.user._id,
            status: { $in: ["Pending", "Approved"] }
        });

        if (existingClaim) {
            return res.status(409).json({
                success: false,
                message: "You already requested this listing"
            });
        }

        // Create claim
        const claim = await Claim.create({
            listing: item._id,
            receiver: req.user._id,
            donor: item.donor,
            status: "Pending",
            otp: String(Math.floor(1000 + Math.random() * 9000)),
        });

        // Notify donor
        await notify(
            item.donor,
            `${req.user.name} requested ${item.title}`,
            "claim",
            item._id
        );

        return res.status(201).json({
            success: true,
            message: "Food claim request submitted successfully",
            claim
        });

    } catch (error) {
        console.error("Error in createClaim:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};

export const getClaim = async (req, res) => {
    try {
        const q =
            req.user.role === "admin"
                ? {}
                : req.user.role === "donor"
                    ? { donor: req.user._id }
                    : { receiver: req.user._id };

        const claims = await Claim.find(q)
            .populate("listing")
            .populate("receiver", "name organization")
            .populate("donor", "name organization")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: claims.length,
            claims
        });

    } catch (error) {
        console.error("Error in getClaim:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};


export const approveClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id).populate("listing");

    if (!claim) {
      return res.status(404).json({ success: false, message: "Claim not found" });
    }
    if (!claim.listing) {
      return res.status(404).json({ success: false, message: "Associated listing no longer exists" });
    }

    const isAuthorized = req.user.role === "admin" || claim.donor.equals(req.user._id);
    if (!isAuthorized) {
      return res.status(403).json({ success: false, message: "Not authorized to approve this claim" });
    }

    const updatedListing = await FoodListing.findOneAndUpdate(
      { _id: claim.listing._id, status: "Available" },
      { $set: { status: "Claimed", receiver: claim.receiver } },
      { new: true }
    );

    if (!updatedListing) {
      return res.status(400).json({ success: false, message: "Listing is no longer available" });
    }

    // 2. Approve this claim only if it is still "Pending"
    const updatedClaim = await Claim.findOneAndUpdate(
      { _id: claim._id, status: "Pending" },
      { $set: { status: "Approved" } },
      { new: true }
    ).populate("listing");

    if (!updatedClaim) {
      // Rollback listing if claim status changed mid-flight
      await FoodListing.findByIdAndUpdate(claim.listing._id, {
        $set: { status: "Available", receiver: null },
      });
      return res.status(400).json({ success: false, message: "Claim is no longer pending" });
    }

    // 3. Reject all other pending claims for this listing
    await Claim.updateMany(
      { listing: claim.listing._id, _id: { $ne: claim._id }, status: "Pending" },
      { $set: { status: "Rejected" } }
    );

    // 4. Fire notification safely so failures don't fail the HTTP response
    try {
      await notify(
        claim.receiver,
        `Your request for ${updatedListing.title} was approved. Pickup code is available in your claim history.`,
        "approved",
        updatedListing._id
      );
    } catch (notifyErr) {
      console.error("Failed to send approval notification:", notifyErr);
    }

    return res.json({ success: true, data: updatedClaim });
  } catch (e) {
    console.log(e)
    const status = e.name === "CastError" ? 400 : 500;
    return res.status(status).json({ success: false, message: e.message });
  }
};

export const rejectClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id).populate("listing");

    if (!claim) {
      return res.status(404).json({ success: false, message: "Claim not found" });
    }

    const isAuthorized = req.user.role === "admin" || claim.donor.equals(req.user._id);
    if (!isAuthorized) {
      return res.status(403).json({ success: false, message: "Not authorized to reject this claim" });
    }

    // Atomically reject only if the claim is still "Pending"
    const updatedClaim = await Claim.findOneAndUpdate(
      { _id: claim._id, status: "Pending" },
      { $set: { status: "Rejected" } },
      { returnDocument: "after" }
    ).populate("listing");

    if (!updatedClaim) {
      return res.status(400).json({
        success: false,
        message: `Claim cannot be rejected because it is already ${claim.status}`,
      });
    }

    // Notify the receiver safely
    try {
      const title = updatedClaim.listing?.title || "a listing";
      await notify(
        updatedClaim.receiver,
        `Your request for ${title} was declined.`,
        "rejected",
        updatedClaim.listing?._id
      );
    } catch (notifyErr) {
      console.error("Failed to send rejection notification:", notifyErr);
    }

    return res.json({ success: true, data: updatedClaim });
  } catch (e) {
    const status = e.name === "CastError" ? 400 : 500;
    return res.status(status).json({ success: false, message: e.message });
  }
};

export const completeClaim = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.id).populate("listing");

    if (!claim) {
      return res.status(404).json({ success: false, message: "Claim not found" });
    }
    if (!claim.listing) {
      return res.status(404).json({ success: false, message: "Associated listing no longer exists" });
    }

    const isAuthorized = req.user.role === "admin" || claim.donor.equals(req.user._id);
    if (!isAuthorized) {
      return res.status(403).json({ success: false, message: "Not authorized to complete this claim" });
    }

    const submittedOtp = String(req.body.otp ?? "").trim();
    if (!submittedOtp || claim.status !== "Approved" || submittedOtp !== String(claim.otp)) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP or claim is not approved",
      });
    }

    // 1. Atomically transition claim from "Approved" -> "Completed"
    const updatedClaim = await Claim.findOneAndUpdate(
      { _id: claim._id, status: "Approved" },
      { $set: { status: "Completed" } },
      { returnDocument: "after" }
    ).populate("listing");

    if (!updatedClaim) {
      return res.status(400).json({
        success: false,
        message: "Claim was already completed or is no longer approved",
      });
    }

    // 2. Mark the listing as "Completed"
    await FoodListing.findOneAndUpdate(
      { _id: claim.listing._id, status: "Claimed" },
      { $set: { status: "Completed" } }
    );

    // 3. Notify receiver safely
    try {
      await notify(
        updatedClaim.receiver,
        `${updatedClaim.listing.title} pickup was confirmed`,
        "completed",
        updatedClaim.listing._id
      );
    } catch (notifyErr) {
      console.error("Failed to send completion notification:", notifyErr);
    }

    return res.json({
      success: true,
      message: "Pickup verified",
      data: updatedClaim,
    });
  } catch (e) {
    console.log(e)
    const status = e.name === "CastError" ? 400 : 500;
    return res.status(status).json({ success: false, message: e.message });
  }
};