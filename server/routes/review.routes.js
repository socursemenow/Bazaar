import express from "express";
const router = express.Router();
router.get("/", (_, res) => res.json({ message: "Reviews route OK" }));
export default router;