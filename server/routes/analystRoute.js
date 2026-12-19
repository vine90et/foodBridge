import express from "express"
import { protect } from "../middleware/auth.js";
import { getAnalytics } from "../controllers/analystController.js";

const analystRoute = express.Router();

analystRoute.get("/", protect, getAnalytics);

export default analystRoute;