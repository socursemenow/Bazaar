import express from "express";
import http from "http";
import cors from "cors";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import dotenv from "dotenv";
import { Server } from "socket.io";

import { connectDB }    from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { initSocketIO } from "./socket/index.js";

import authRoutes    from "./routes/auth.routes.js";
import userRoutes    from "./routes/user.routes.js";
import productRoutes from "./routes/product.routes.js";
import shopRoutes    from "./routes/shop.routes.js";
import orderRoutes   from "./routes/order.routes.js";
import cartRoutes    from "./routes/cart.routes.js";
import reviewRoutes  from "./routes/review.routes.js";
import adminRoutes   from "./routes/admin.routes.js";
import messageRoutes      from "./routes/message.routes.js";
import notificationRoutes from "./routes/notification.routes.js";

dotenv.config();

const app    = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL, credentials: true },
});
initSocketIO(io);

app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

app.get("/health", (_, res) => res.json({ status: "Bazaar API is running 🛒" }));

app.use("/api/auth",     authRoutes);
app.use("/api/users",    userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/shops",    shopRoutes);
app.use("/api/orders",   orderRoutes);
app.use("/api/cart",     cartRoutes);
app.use("/api/reviews",  reviewRoutes);
app.use("/api/admin",    adminRoutes);
app.use("/api/messages",      messageRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((err, req, res, next) => {
  const status  = err.statusCode || 500;
  const message = err.message    || "Internal Server Error";
  console.error(`[Error] ${status} - ${message}`);
  res.status(status).json({ success: false, message });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, async () => {
  await connectDB();
  await connectRedis();
  console.log(`🚀 Bazaar server running on port ${PORT}`);
});