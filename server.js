import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/productRoutes.js";

dotenv.config();

const app = express();

// ✅ CORS setup — allow your frontend to talk to backend
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "*", // Replace * with your Vercel URL later
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ✅ Middleware
app.use(express.json());

// ✅ MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// ✅ Routes
app.use("/api/products", productRoutes);

// ✅ Root route (just to check if server works)
app.get("/", (req, res) => {
  res.send("Inventory Management Backend is Running ✅");
});

// ✅ Server listen (important fix for Render)
const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
