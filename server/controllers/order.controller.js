import Order   from "../models/Order.model.js";
import Product from "../models/Product.model.js";
import Shop    from "../models/Shop.model.js";

// POST /api/orders
export const createOrder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod, voucher, notes } = req.body;

    if (!items?.length)
      return res.status(400).json({ message: "No items in order" });

    // Validate stock & build order items
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = await Product.findById(item._id).populate("shop", "_id name");
      if (!product) return res.status(404).json({ message: `Product not found: ${item._id}` });
      if (product.stock < item.quantity)
        return res.status(400).json({ message: `Insufficient stock for ${product.name}` });

      orderItems.push({
        product:  product._id,
        shop:     product.shop._id,
        name:     product.name,
        image:    product.images?.[0] || "",
        price:    product.basePrice,
        quantity: item.quantity,
        variant:  item.variant || "",
      });
      subtotal += product.basePrice * item.quantity;
    }

    const shippingFee = 50;
    const discount    = voucher ? 50 : 0;  // flat ₱50 off with any voucher (demo)
    const total       = subtotal + shippingFee - discount;

    const order = await Order.create({
      buyer: req.user._id,
      items:  orderItems,
      shippingAddress,
      paymentMethod: paymentMethod || "cod",
      subtotal,
      shippingFee,
      discount,
      total,
      voucher,
      notes,
    });

    // Decrement stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item._id, {
        $inc: { stock: -item.quantity, sold: item.quantity },
      });
    }

    const populated = await Order.findById(order._id)
      .populate("items.product", "name images")
      .populate("buyer", "name email");

    res.status(201).json({ success: true, order: populated });
  } catch (err) { next(err); }
};

// GET /api/orders  (my orders)
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ buyer: req.user._id })
      .sort({ createdAt: -1 })
      .populate("items.product", "name images");
    res.json({ success: true, orders });
  } catch (err) { next(err); }
};

// GET /api/orders/:id
export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.product", "name images slug")
      .populate("buyer", "name email");

    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.buyer._id.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not your order" });

    res.json({ success: true, order });
  } catch (err) { next(err); }
};

// PUT /api/orders/:id/cancel
export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.buyer.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not your order" });
    if (!["pending", "confirmed"].includes(order.orderStatus))
      return res.status(400).json({ message: "Cannot cancel this order" });

    order.orderStatus = "cancelled";
    await order.save();

    // Restore stock
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, sold: -item.quantity },
      });
    }

    res.json({ success: true, order });
  } catch (err) { next(err); }
};