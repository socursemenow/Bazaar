import Notification from "../models/Notification.model.js";
import Shop        from "../models/Shop.model.js";

const onlineUsers = new Map(); // userId → socketId

export const initSocketIO = (io) => {
  io.on("connection", (socket) => {

    // ── User online ──────────────────────────────────────────────
    socket.on("user:online", (userId) => {
      onlineUsers.set(String(userId), socket.id);
    });

    // ── Private chat ─────────────────────────────────────────────
    socket.on("message:send", async ({ toUserId, fromUser, message }) => {
      const targetSocket = onlineUsers.get(String(toUserId));

      // Deliver in real-time if online
      if (targetSocket) {
        io.to(targetSocket).emit("message:receive", message);
        // Ping notification count update
        io.to(targetSocket).emit("notification:new");
      }

      // Save notification in DB
      try {
        await Notification.create({
          user:  toUserId,
          type:  "message",
          title: `New message from ${fromUser?.name || "someone"}`,
          body:  message.text?.slice(0, 80),
          link:  `/chat/${message.sender}`,
        });
      } catch {}
    });

    // ── Order placed → notify seller ─────────────────────────────
    socket.on("order:placed", async ({ shopOwnerId, orderData }) => {
      const targetSocket = onlineUsers.get(String(shopOwnerId));

      if (targetSocket) {
        io.to(targetSocket).emit("notification:new");
        io.to(targetSocket).emit("order:incoming", orderData);
      }

      try {
        await Notification.create({
          user:  shopOwnerId,
          type:  "order",
          title: "New order received! 🛒",
          body:  `Order of ₱${orderData.total?.toLocaleString()} — ${orderData.items?.length} item(s)`,
          link:  "/seller",
        });
      } catch {}
    });

    // ── Order status update → notify buyer ───────────────────────
    socket.on("order:update", ({ buyerId, orderId, status }) => {
      const targetSocket = onlineUsers.get(String(buyerId));
      if (targetSocket) {
        io.to(targetSocket).emit("order:status", { orderId, status });
        io.to(targetSocket).emit("notification:new");
      }
    });

    // ── Typing indicators ─────────────────────────────────────────
    socket.on("typing:start", ({ toUserId, fromName }) => {
      const t = onlineUsers.get(String(toUserId));
      if (t) io.to(t).emit("typing:show", { fromName });
    });

    socket.on("typing:stop", ({ toUserId }) => {
      const t = onlineUsers.get(String(toUserId));
      if (t) io.to(t).emit("typing:hide");
    });

    // ── Disconnect ────────────────────────────────────────────────
    socket.on("disconnect", () => {
      for (const [userId, sId] of onlineUsers.entries()) {
        if (sId === socket.id) { onlineUsers.delete(userId); break; }
      }
    });
  });
};