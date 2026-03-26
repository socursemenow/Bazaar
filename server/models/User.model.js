import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name:         { type: String, required: true, trim: true },
  email:        { type: String, required: true, unique: true, lowercase: true },
  password:     { type: String, minlength: 6 },
  avatar:       { type: String, default: "" },
  role:         { type: String, enum: ["buyer", "seller", "admin"], default: "buyer" },
  isVerified:   { type: Boolean, default: false },
  googleId:     { type: String },
  address: [{
    label:     String,
    street:    String,
    city:      String,
    province:  String,
    zip:       String,
    isDefault: { type: Boolean, default: false },
  }],
  wishlist:     [{ type: mongoose.Schema.Types.ObjectId, ref: "Product" }],
  refreshToken: { type: String },
}, { timestamps: true });

export default mongoose.model("User", userSchema);