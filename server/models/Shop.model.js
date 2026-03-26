import mongoose from "mongoose";

const shopSchema = new mongoose.Schema({
  owner:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, unique: true },
  logo:        { type: String, default: "" },
  banner:      { type: String, default: "" },
  description: { type: String, default: "" },
  rating:      { type: Number, default: 0 },
  followers:   [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  isApproved:  { type: Boolean, default: false },
  totalSales:  { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model("Shop", shopSchema);