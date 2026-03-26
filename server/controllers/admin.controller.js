import User    from "../models/User.model.js";
import Product from "../models/Product.model.js";
import Order   from "../models/Order.model.js";
import Shop    from "../models/Shop.model.js";

// GET /api/admin/stats
export const getStats = async (req, res, next) => {
  try {
    const [users, products, orders, shops] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Shop.countDocuments(),
    ]);

    const revenue = await Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$total" } } },
    ]);

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 }).limit(5)
      .populate("buyer", "name email");

    const recentUsers = await User.find()
      .sort({ createdAt: -1 }).limit(5)
      .select("name email role createdAt");

    res.json({
      success: true,
      stats: {
        users, products, orders, shops,
        revenue: revenue[0]?.total || 0,
      },
      recentOrders,
      recentUsers,
    });
  } catch (err) { next(err); }
};

// GET /api/admin/users
export const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (search) filter.$or = [
      { name:  { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select("-password -refreshToken")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));
    res.json({ success: true, users, total });
  } catch (err) { next(err); }
};

// PUT /api/admin/users/:id
export const updateUser = async (req, res, next) => {
  try {
    const { role, isVerified } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id, { role, isVerified }, { new: true }
    ).select("-password -refreshToken");
    res.json({ success: true, user });
  } catch (err) { next(err); }
};

// DELETE /api/admin/users/:id
export const deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString())
      return res.status(400).json({ message: "Cannot delete yourself" });
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "User deleted" });
  } catch (err) { next(err); }
};

// GET /api/admin/orders
export const getOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = status ? { orderStatus: status } : {};
    const total  = await Order.countDocuments(filter);
    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate("buyer", "name email");
    res.json({ success: true, orders, total });
  } catch (err) { next(err); }
};

// PUT /api/admin/orders/:id
export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { orderStatus: req.body.orderStatus },
      { new: true }
    ).populate("buyer", "name email");
    res.json({ success: true, order });
  } catch (err) { next(err); }
};

// GET /api/admin/products
export const getProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const total    = await Product.countDocuments();
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .populate("shop", "name");
    res.json({ success: true, products, total });
  } catch (err) { next(err); }
};

// PUT /api/admin/products/:id/approve
export const approveProduct = async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isApproved: req.body.isApproved },
      { new: true }
    );
    res.json({ success: true, product });
  } catch (err) { next(err); }
};