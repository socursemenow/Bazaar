import Shop    from "../models/Shop.model.js";
import Product from "../models/Product.model.js";
import Order   from "../models/Order.model.js";
import User    from "../models/User.model.js";

// POST /api/shops  — create shop (seller registers)
export const createShop = async (req, res, next) => {
  try {
    const existing = await Shop.findOne({ owner: req.user._id });
    if (existing) return res.status(400).json({ message: "You already have a shop" });

    const { name, description } = req.body;
    const slug = name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now();

    const shop = await Shop.create({
      owner: req.user._id,
      name, slug, description,
      isApproved: true, // auto-approve for demo
    });

    // Attach shopId to user & upgrade role
    await User.findByIdAndUpdate(req.user._id, {
      role:   "seller",
      shopId: shop._id,
    });

    res.status(201).json({ success: true, shop });
  } catch (err) { next(err); }
};

// GET /api/shops/mine — seller's own shop
export const getMyShop = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: "No shop found" });
    res.json({ success: true, shop });
  } catch (err) { next(err); }
};

// GET /api/shops/mine/products
export const getMyProducts = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: "No shop found" });

    const products = await Product.find({ shop: shop._id }).sort({ createdAt: -1 });
    res.json({ success: true, products });
  } catch (err) { next(err); }
};

// GET /api/shops/mine/orders
export const getMyShopOrders = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: "No shop found" });

    const orders = await Order.find({ "items.shop": shop._id })
      .sort({ createdAt: -1 })
      .populate("buyer", "name email")
      .populate("items.product", "name images");

    res.json({ success: true, orders });
  } catch (err) { next(err); }
};

// GET /api/shops/mine/stats
export const getMyShopStats = async (req, res, next) => {
  try {
    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) return res.status(404).json({ message: "No shop found" });

    const products     = await Product.countDocuments({ shop: shop._id });
    const orders       = await Order.find({ "items.shop": shop._id });
    const totalRevenue = orders
      .filter((o) => o.orderStatus !== "cancelled")
      .reduce((sum, o) => {
        const shopItems = o.items.filter((i) => i.shop?.toString() === shop._id.toString());
        return sum + shopItems.reduce((s, i) => s + i.price * i.quantity, 0);
      }, 0);
    const totalOrders  = orders.length;
    const lowStock     = await Product.countDocuments({ shop: shop._id, stock: { $lte: 5 } });

    res.json({ success: true, stats: { products, totalOrders, totalRevenue, lowStock } });
  } catch (err) { next(err); }
};

// PUT /api/shops/mine
export const updateMyShop = async (req, res, next) => {
  try {
    const shop = await Shop.findOneAndUpdate(
      { owner: req.user._id },
      { name: req.body.name, description: req.body.description },
      { new: true }
    );
    res.json({ success: true, shop });
  } catch (err) { next(err); }
};