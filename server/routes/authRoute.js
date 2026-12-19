import express from "express"
import { login, logout, me, register } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const authRouter = express.Router();

authRouter.post("/register", register)

authRouter.post("/login", login)

authRouter.get("/me", protect, me);

authRouter.post("/logout", logout);

export default authRouter;