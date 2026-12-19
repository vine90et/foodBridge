import express from "express"
import { protect } from "../middleware/auth.js";
import { getNotifications, markAllNotificationsAsRead } from "../controllers/notificationController.js";

const notificationRoute = express.Router();

notificationRoute.get("/", protect, getNotifications);

notificationRoute.patch("/read", protect, markAllNotificationsAsRead);


export default notificationRoute;