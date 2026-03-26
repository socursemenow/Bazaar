import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "../features/product/productSlice.js";
import { addToCart } from "../features/cart/cartSlice.js";
import toast from "react-hot-toast";
import { ShoppingCart, ChevronRight } from "lucide-react";

const CATEGORIES = [
  { name: "Electronics",   emoji: "📱", color: "bg-blue-50   text-blue-600"   },
  { name: "Fashion",       emoji: "👗", color: "bg-pink-50   text-pink-600"   },
  { name: "Home & Living", emoji: "🏠", color: "bg-green-50  text-green-600"  },
  { name: "Beauty",        emoji: "💄", color: "bg-rose-50   text-rose-600"   },
  { name: "Sports",        emoji: "⚽", color: "bg-orange-50 text-orange-600" },
  { name: "Toys",          emoji: "🧸", color: "bg-yellow-50 text-yellow-600" },
  { name: "Books",         emoji: "📚", color: "bg-purple-50 text-purple-600" },
  { name: "Food",          emoji: "🍜", color: "bg-amber-50  text-amber-600"  },
];

function Stars({ rating }) {
  return (
    <div className="flex">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={`w-3 h-3 ${i < Math.round(rating) ? "fill-yellow-400" : "fill-gray-200"}`}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  );
}

function ProductCard({ product }) {
  const dispatch   = useDispatch();
  const [imgError, setImgError] = useState(false);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    dispatch(addToCart(product));
    toast.success("Added to cart!");
  };

  return (
    <Link to={`/products/${product.slug}`}
      className="group bg-white rounded-xl border border-gray-100 overflow-hidden
        hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div className="relative overflow-hidden bg-gray-50 aspect-square">
        <img
          src={imgError || !product.images?.[0]
            ? "https://placehold.co/300x300?text=No+Image"
            : product.images[0]}
          alt={product.name}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {product.sold > 100 && (
          <span className="absolute top-2 left-2 bg-[#ee4d2d] text-white text-[10px] font-bold px-2 py-0.5 rounded">
            BESTSELLER
          </span>
        )}
        <button onClick={handleAdd}
          className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-white shadow
            flex items-center justify-center opacity-0 group-hover:opacity-100
            hover:bg-[#ee4d2d] hover:text-white transition-all duration-200">
          <ShoppingCart size={14} />
        </button>
      </div>
      <div className="p-3 flex flex-col flex-1">
        <p className="text-xs text-gray-400 mb-0.5 truncate">{product.shop?.name}</p>
        <p className="text-sm text-gray-700 line-clamp-2 flex-1 leading-snug">{product.name}</p>
        <div className="flex items-center gap-1 mt-1">
          <Stars rating={product.rating} />
          <span className="text-[10px] text-gray-400">({product.numReviews})</span>
        </div>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[#ee4d2d] font-bold text-sm">₱{product.basePrice?.toLocaleString()}</span>
          <span className="text-[10px] text-gray-400">{product.sold} sold</span>
        </div>
      </div>
    </Link>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="h-3 bg-gray-200 rounded w-1/4" />
      </div>
    </div>
  );
}

export default function HomePage() {
  const dispatch = useDispatch();
  const { items: products, loading } = useSelector((s) => s.product);

  useEffect(() => {
    dispatch(fetchProducts({ sort: "sold", limit: 10 }));
  }, [dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">

      {/* ── Hero ── */}
      <div className="relative bg-gradient-to-r from-[#ee4d2d] to-[#f7a58c] rounded-2xl overflow-hidden">
        <div className="flex flex-col md:flex-row items-center justify-between px-8 py-10 md:px-14 md:py-16 gap-6">
          <div className="flex-1">
            <span className="inline-block bg-white/20 text-white text-xs px-3 py-1 rounded-full mb-4">
              🎉 Welcome to Bazaar PH
            </span>
            <h1 className="text-3xl md:text-5xl font-bold text-white leading-tight mb-3">
              Shop Everything<br />on Bazaar
            </h1>
            <p className="text-white/80 mb-6 text-sm md:text-base">
              Thousands of products. Local sellers. Great prices.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link to="/products"
                className="bg-white text-[#ee4d2d] font-semibold px-6 py-2.5 rounded-lg
                  hover:bg-orange-50 transition-colors text-sm">
                Shop Now →
              </Link>
              <Link to="/seller"
                className="bg-white/20 text-white font-medium px-6 py-2.5 rounded-lg
                  hover:bg-white/30 transition-colors text-sm">
                Start Selling
              </Link>
            </div>
          </div>
          <div className="text-8xl select-none hidden sm:block drop-shadow-lg">🛒</div>
        </div>
      </div>

      {/* ── Categories ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">Shop by Category</h2>
          <Link to="/products" className="text-sm text-[#ee4d2d] flex items-center gap-0.5 hover:underline">
            See all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
          {CATEGORIES.map((c) => (
            <Link key={c.name} to={`/products?category=${c.name}`}
              className="bg-white rounded-xl p-3 flex flex-col items-center gap-2
                hover:shadow-md transition-all duration-200 border border-gray-100
                hover:-translate-y-0.5 text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${c.color}`}>
                {c.emoji}
              </div>
              <span className="text-xs text-gray-600 font-medium leading-tight">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Flash sale banner ── */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-400 rounded-2xl p-5 flex items-center justify-between text-white">
        <div>
          <p className="font-bold text-xl flex items-center gap-2">⚡ Flash Sale</p>
          <p className="text-white/80 text-sm mt-0.5">Up to 70% off — limited time only!</p>
        </div>
        <Link to="/products?sale=true"
          className="bg-white text-orange-500 font-semibold px-5 py-2 rounded-lg text-sm hover:bg-orange-50 transition-colors shrink-0">
          See Deals
        </Link>
      </div>

      {/* ── Best Selling Products ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">🔥 Best Selling</h2>
          <Link to="/products?sort=sold"
            className="text-sm text-[#ee4d2d] flex items-center gap-0.5 hover:underline">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {loading
            ? Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} />)
            : products.map((p) => <ProductCard key={p._id} product={p} />)
          }
        </div>
      </section>

      {/* ── Why Bazaar ── */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: "🚚", title: "Fast Delivery",    desc: "Nationwide shipping" },
          { icon: "🔒", title: "Secure Payment",   desc: "Safe checkout always" },
          { icon: "↩️", title: "Easy Returns",     desc: "7-day return policy"  },
          { icon: "💬", title: "24/7 Support",     desc: "Chat with sellers"    },
        ].map((f) => (
          <div key={f.title}
            className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3">
            <span className="text-2xl">{f.icon}</span>
            <div>
              <p className="text-sm font-semibold text-gray-700">{f.title}</p>
              <p className="text-xs text-gray-400">{f.desc}</p>
            </div>
          </div>
        ))}
      </section>

      {/* ── New Arrivals ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-800">✨ New Arrivals</h2>
          <Link to="/products?sort=createdAt"
            className="text-sm text-[#ee4d2d] flex items-center gap-0.5 hover:underline">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => <SkeletonCard key={i} />)
            : [...products].reverse().slice(0, 5).map((p) => <ProductCard key={p._id} product={p} />)
          }
        </div>
      </section>

    </div>
  );
}