import express from "express"
import { protect, roles } from "../middleware/auth.js";
import { approveClaim, completeClaim, createClaim, getClaim, rejectClaim } from "../controllers/claimsController.js";

const claimsRoute = express.Router();

claimsRoute.get("/", protect, getClaim );

claimsRoute.post("/listings/:id/claim", protect, roles("receiver"), createClaim);

claimsRoute.patch("/:id/approve", protect, roles("donor", "admin"), approveClaim);

claimsRoute.patch("/:id/reject",protect,roles("donor", "admin"), rejectClaim);

claimsRoute.patch("/:id/complete",protect,roles("donor", "admin"), completeClaim);

export default claimsRoute;