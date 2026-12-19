import express from "express";
import { protect, roles } from "../middleware/auth.js";
import {getAllUsers, verifyUser,getAdminSummary,} from "../controllers/adminController.js";

const adminRouter = express.Router();

// Protect all routes in this router and restrict to admins
adminRouter.use(protect, roles("admin"));

adminRouter.get("/users", getAllUsers);
adminRouter.patch("/users/:id/verify", verifyUser);
adminRouter.get("/summary", getAdminSummary);

export default adminRouter;