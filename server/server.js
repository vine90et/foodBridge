import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRouter from "./routes/authRoute.js";
import listingRoute from "./routes/listingRoute.js";
import claimsRoute from "./routes/claimsRoute.js";
import notificationRoute from "./routes/notificationRoute.js";
import adminRouter from "./routes/adminRoute.js";
import analystRoute from "./routes/analystRoute.js";
import { connectDb } from "./utils/connectDb.js";

dotenv.config();
const app = express();
app.use(cookieParser());
app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://foodbridge-eight-omega.vercel.app"
  ],
  credentials: true
}));
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_, res) => res.json({ status: "ok" }));


// ------------------ AUTH -------------------//
app.use("/api/auth", authRouter);


//------------------ Listing --------------------//
app.use("/api/listings", listingRoute);


//------------------ claims --------------------//
app.use("/api/claims", claimsRoute)


//------------------ Notification -----------------//
app.use("/api/notifications", notificationRoute);


//------------------AdminRoute --------------------//
app.use("/api/admin", adminRouter)


//------------------AnalystRoute ----------------//
app.use("/api/analytics", analystRoute);

const port = process.env.PORT || 5000;

const startServer = async () => {
  await connectDb();
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer();
