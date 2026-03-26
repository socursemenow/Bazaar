import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  shop:     { type: mongoose.Schema.Types.ObjectId, ref: "Shop" },
  name:     String,
  image:    String,
  price:    Number,
  quantity: Number,
  variant:  String,
});

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [orderItemSchema],
  shippingAddress: {
    street:   String,
    city:     String,
    province: String,
    zip:      String,
  },
  paymentMethod:  { type: String, enum: ["cod", "gcash", "card"], default: "cod" },
  paymentStatus:  { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
  orderStatus:    { type: String, enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"], default: "pending" },
  subtotal:       Number,
  shippingFee:    { type: Number, default: 50 },
  discount:       { type: Number, default: 0 },
  total:          Number,
  voucher:        { type: String },
  trackingNumber: { type: String },
  notes:          { type: String },
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);