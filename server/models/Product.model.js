import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
  name:  { type: String },
  price: { type: Number, required: true },
  stock: { type: Number, default: 0 },
  sku:   { type: String },
});

const productSchema = new mongoose.Schema({
  shop:        { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
  name:        { type: String, required: true, trim: true },
  slug:        { type: String, unique: true },
  description: { type: String, default: "" },
  category:    { type: String, required: true },
  tags:        [String],
  images:      [String],
  basePrice:   { type: Number, required: true },
  variants:    [variantSchema],
  stock:       { type: Number, default: 0 },
  sold:        { type: Number, default: 0 },
  rating:      { type: Number, default: 0 },
  numReviews:  { type: Number, default: 0 },
  isPublished: { type: Boolean, default: true },
  isApproved:  { type: Boolean, default: true },
}, { timestamps: true });

productSchema.index({ name: "text", description: "text", tags: "text" });

export default mongoose.model("Product", productSchema);