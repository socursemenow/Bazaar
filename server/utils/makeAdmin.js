import dotenv from "dotenv";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import User from "../models/User.model.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

await mongoose.connect(process.env.MONGO_URI);
console.log("✅ Connected");

const user = await User.findOneAndUpdate(
  { email: "seller@bazaar.ph" },
  { role: "admin" },
  { new: true }
);

if (user) console.log(`✅ ${user.email} is now an admin`);
else console.log("❌ User not found");

await mongoose.disconnect();
process.exit(0);