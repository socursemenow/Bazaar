import Product from "../models/Product.model.js";
import Shop    from "../models/Shop.model.js";
import { bufferToBase64 } from "../middleware/upload.middleware.js";
import slugify from "../utils/slugify.js";

// GET /api/products
export const getProducts = async (req, res, next) => {
  try {
    const {
      search, category, minPrice, maxPrice,
      sort = "createdAt", page = 1, limit = 20,
    } = req.query;

    const filter = { isPublished: true, isApproved: true };

    const cleanSearch = search?.trim();
    if (cleanSearch) filter.$text = { $search: cleanSearch };

    if (category && category !== "All Categories" && category !== "undefined")
      filter.category = category;

    if (minPrice || maxPrice) {
      filter.basePrice = {};
      if (minPrice) filter.basePrice.$gte = Number(minPrice);
      if (maxPrice) filter.basePrice.$lte = Number(maxPrice);
    }

    const sortMap = {
      createdAt:  { createdAt: -1 },
      price_asc:  { basePrice: 1 },
      price_desc: { basePrice: -1 },
      rating:     { rating: -1 },
      sold:       { sold: -1 },
    };

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Product.countDocuments(filter);

    const products = await Product.find(filter)
      .populate("shop", "name slug logo owner")
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true, products, total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    console.error("❌ getProducts error:", err.message);
    next(err);
  }
};

// GET /api/products/:slug
export const getProductBySlug = async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
      .populate("shop", "name slug logo rating followers owner")
      .lean();
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ success: true, product });
  } catch (err) { next(err); }
};

// POST /api/products
export const createProduct = async (req, res, next) => {
  try {
    const { name, description, category, basePrice, stock, tags } = req.body;

    if (!name || !category || !basePrice)
      return res.status(400).json({ message: "Name, category and price are required" });

    // Find or auto-create shop
    let shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) {
      shop = await Shop.create({
        owner:      req.user._id,
        name:       `${req.user.name}'s Shop`,
        slug:       `${req.user.name.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}`,
        isApproved: true,
      });
    }

    // Convert uploaded images to base64
    const imageUrls = req.files?.map((f) => bufferToBase64(f)) || [];

    const product = await Product.create({
      shop:        shop._id,
      name,
      slug:        slugify(name),
      description: description || "",
      category,
      basePrice:   Number(basePrice),
      stock:       Number(stock) || 0,
      tags:        tags ? tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
      images:      imageUrls,
      isPublished: true,
      isApproved:  true,
    });

    res.status(201).json({ success: true, product });
  } catch (err) {
    console.error("❌ createProduct error:", err.message);
    next(err);
  }
};

// PUT /api/products/:id
export const updateProduct = async (req, res, next) => {
  try {
    const updates = { ...req.body };

    // Replace images if new ones uploaded
    if (req.files?.length) {
      updates.images = req.files.map((f) => bufferToBase64(f));
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id, updates, { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ success: true, product });
  } catch (err) { next(err); }
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Product deleted" });
  } catch (err) { next(err); }
};