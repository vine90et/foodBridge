import mongoose from "mongoose";
import FoodListing from "../models/FoodListing.js";




export const getItems = async (req, res) => {
    try {
        const { category, dietary, search, urgent, status } = req.query;

        const q = {
            status: status || "Available",
            deadline: { $gt: new Date() }
        };

        if (category) q.category = category;
        if (dietary) q.dietary = dietary;

        if (search) {
            q.$or = [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
                { address: { $regex: search, $options: "i" } },
            ];
        }

        if (urgent === "true") {
            q.deadline = {
                $gt: new Date(),
                $lt: new Date(Date.now() + 24 * 60 * 60 * 1000),
            };
        }

        const data = await FoodListing.find(q)
            .populate("donor", "name organization")
            .populate("receiver", "name organization")
            .sort({ deadline: 1 });

        return res.status(200).json({
            success: true,
            count: data.length,
            data
        });

    } catch (error) {
        console.error("Get Items Error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });
    }
};

export const createItem = async (req, res) => {
    try {
        const listing = await FoodListing.create({
            ...req.body,
            donor: req.user._id,
            status: "Available",
        });
        res.status(201).json({
            success: true,
            message: "Item listed successfully",
            listing
        });
    } catch (error) {
        console.log("error in create Item contrller")
        res.status(400).json({ message: error.message });
    }
}

export const edititem = async (req, res) => {
    try {
        const id = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID",
            });
        }

        const item = await FoodListing.findById(id);

        if (!item) return res.status(404).json({ 
            success:false, 
            message: "Listing not found" 
        });

        const isAdmin = req.user.role === "admin";
        const isOwner = item.donor?.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Not your listing"
            });
        }

        if (item.status !== "Available"){
          return res
            .status(400)
            .json({ message: "Only available listings can be edited" });
        }

        const allowedUpdates = ["title", "description", "quantity", "pickupLocation", "expiresAt"];
        for (const key of allowedUpdates) {
            if (req.body[key] !== undefined) {
                item[key] = req.body[key];
            }
        }
        await item.save();

        return res.status(200).json({
            success: true,
            data: item,
        });
    } catch (error) {
        console.error("Error in edititem:", error);

        return res.status(
            error.name === "ValidationError" ? 400 : 500
        ).json({
            success: false,
            message: error.name === "ValidationError"
                ? error.message
                : "Internal server error"
        });
    }
};

export const deleteItem = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid listing ID"
            });
        }

        const item = await FoodListing.findById(id);

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Listing not found"
            });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = item.donor?.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Not your listing"
            });
        }

        if (item.status !== "Available") {
            return res.status(400).json({
                success: false,
                message: "Only available listings can be cancelled"
            });
        }

        item.status = "Cancelled";
        await item.save();

        return res.status(200).json({
            success: true,
            message: "Listing cancelled successfully",
            listing: item
        });

    } catch (error) {
        console.error("Error in deleteItem:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};