import express from "express";
const router = express.Router();
router.get("/", (_, res) => res.json({ message: "Cart route OK" }));
export default router;