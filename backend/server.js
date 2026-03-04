import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

dotenv.config();
connectDB();

const app = express();

/* Stripe webhook needs raw body */
app.use("/api/orders/webhook", express.raw({ type: "application/json" }));

app.use(express.json());

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use(limiter);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);


app.listen(process.env.PORT, () =>
  console.log(`Server running on ${process.env.PORT}`)
);