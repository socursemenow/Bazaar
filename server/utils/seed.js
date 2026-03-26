import mongoose from "mongoose";
import dotenv from "dotenv";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";
import User    from "../models/User.model.js";
import Shop    from "../models/Shop.model.js";
import Product from "../models/Product.model.js";

// Load .env from server root regardless of where script is run from
const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, "../.env") });

const SAMPLE_PRODUCTS = [
  { name: "Wireless Earbuds Pro",    category: "Electronics",   basePrice: 1299, stock: 50,  image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400" },
  { name: "Slim Fit Polo Shirt",     category: "Fashion",       basePrice: 349,  stock: 100, image: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400" },
  { name: "Ceramic Coffee Mug Set",  category: "Home & Living", basePrice: 499,  stock: 30,  image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400" },
  { name: "Vitamin C Serum 30ml",    category: "Beauty",        basePrice: 699,  stock: 80,  image: "https://images.unsplash.com/photo-1556228578-dd539282b964?w=400" },
  { name: "Yoga Mat Non-slip",       category: "Sports",        basePrice: 899,  stock: 40,  image: "https://images.unsplash.com/photo-1601925228640-7f2b42b90a1a?w=400" },
  { name: "LEGO Classic Set 500pcs", category: "Toys",          basePrice: 1499, stock: 20,  image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400" },
  { name: "Atomic Habits Book",      category: "Books",         basePrice: 399,  stock: 60,  image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400" },
  { name: "Instant Ramen 6-Pack",    category: "Food",          basePrice: 149,  stock: 200, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400" },
  { name: "Mechanical Keyboard",     category: "Electronics",   basePrice: 2499, stock: 15,  image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400" },
  { name: "Running Shoes",           category: "Sports",        basePrice: 2199, stock: 35,  image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400" },
  { name: "Tote Bag Canvas",         category: "Fashion",       basePrice: 299,  stock: 90,  image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=400" },
  { name: "Air Purifier Compact",    category: "Home & Living", basePrice: 3499, stock: 12,  image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400" },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  await Promise.all([User.deleteMany({}), Shop.deleteMany({}), Product.deleteMany({})]);
  console.log("🗑  Cleared existing data");

  const seller = await User.create({
    name:       "Bazaar Seller",
    email:      "seller@bazaar.ph",
    password:   await bcrypt.hash("password123", 10),
    role:       "seller",
    isVerified: true,
  });

  const shop = await Shop.create({
    owner:       seller._id,
    name:        "Bazaar Official Store",
    slug:        "bazaar-official",
    description: "Your one-stop shop for everything!",
    isApproved:  true,
  });

  const products = SAMPLE_PRODUCTS.map((p, i) => ({
    shop:        shop._id,
    name:        p.name,
    slug:        p.name.toLowerCase().replace(/\s+/g, "-") + "-" + (i + 1),
    description: `High quality ${p.name} available at Bazaar.`,
    category:    p.category,
    basePrice:   p.basePrice,
    stock:       p.stock,
    images:      [p.image],
    rating:      parseFloat((Math.random() * 2 + 3).toFixed(1)),
    numReviews:  Math.floor(Math.random() * 200 + 10),
    sold:        Math.floor(Math.random() * 500),
    isPublished: true,
    isApproved:  true,
  }));

  await Product.insertMany(products);
  console.log(`✅ Seeded ${products.length} products`);
  console.log("📧 Seller: seller@bazaar.ph / password123");

  await mongoose.disconnect();
  console.log("✅ Done!");
}

seed().catch((err) => { console.error(err); process.exit(1); });