import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { fetchProductBySlug } from "../features/product/productSlice.js";
import { addToCart } from "../features/cart/cartSlice.js";
import Spinner from "../components/common/Spinner.jsx";
import toast from "react-hot-toast";
import { ShoppingCart, Store, Star, ChevronLeft, MessageCircle } from "lucide-react";

function Stars({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20"
          className={`${i < Math.round(rating) ? "fill-yellow-400" : "fill-gray-200"}`}
          style={{ width: size, height: size }}>
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
        </svg>
      ))}
    </div>
  );
}

export default function ProductPage() {
  const { slug }    = useParams();
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const { current: product, loading, error } = useSelector((s) => s.product);
  const { user }    = useSelector((s) => s.auth);
  const [activeImg, setActiveImg] = useState(0);
  const [qty,       setQty]       = useState(1);
  const [imgErrors, setImgErrors] = useState({});

  useEffect(() => {
    if (slug) {
      dispatch(fetchProductBySlug(slug));
      setActiveImg(0);
      setQty(1);
      window.scrollTo(0, 0);
    }
  }, [slug, dispatch]);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addToCart({ ...product, quantity: qty }));
    toast.success("Added to cart! 🛒");
  };

  const handleBuyNow = () => {
    if (!product) return;
    dispatch(addToCart({ ...product, quantity: qty }));
    navigate("/checkout");
  };

  const handleChatSeller = () => {
    if (!user) { toast.error("Please login to chat"); navigate("/login"); return; }
    const ownerId = product.shop?.owner?._id || product.shop?.owner;
    if (!ownerId) { toast.error("Seller info unavailable"); return; }
    navigate(`/chat/${ownerId}`);
  };

  // Loading state
  if (loading) return <Spinner full />;

  // Error or not found
  if (error || !product) return (
    <div className="max-w-5xl mx-auto px-4 py-16 text-center">
      <p className="text-6xl mb-4">😕</p>
      <p className="text-gray-600 font-medium text-lg mb-2">Product not found</p>
      <p className="text-gray-400 text-sm mb-6">This product may have been removed or the link is invalid.</p>
      <Link to="/products"
        className="btn-primary inline-block px-6 py-2.5 rounded-lg text-sm font-medium">
        Browse Products
      </Link>
    </div>
  );

  const images = product.images?.length
    ? product.images
    : ["https://placehold.co/500x500?text=No+Image"];

  const isOwnProduct = user && (
    product.shop?.owner === user._id ||
    product.shop?.owner?._id === user._id
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-gray-400 mb-5 flex-wrap">
        <Link to="/" className="hover:text-[#ee4d2d] transition-colors">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-[#ee4d2d] transition-colors">Products</Link>
        <span>/</span>
        <Link to={`/products?category=${product.category}`}
          className="hover:text-[#ee4d2d] transition-colors">{product.category}</Link>
        <span>/</span>
        <span className="text-gray-600 truncate max-w-[200px]">{product.name}</span>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6
        grid grid-cols-1 md:grid-cols-2 gap-8">

        {/* ── Images ── */}
        <div className="flex flex-col gap-3">
          {/* Main image */}
          <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100">
            <img
              src={imgErrors[activeImg]
                ? "https://placehold.co/500x500?text=No+Image"
                : images[activeImg]}
              alt={product.name}
              onError={() => setImgErrors((e) => ({ ...e, [activeImg]: true }))}
              className="w-full h-full object-contain hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors
                    ${activeImg === i ? "border-[#ee4d2d]" : "border-gray-200 hover:border-gray-300"}`}>
                  <img src={imgErrors[i] ? "https://placehold.co/64x64" : img}
                    alt={`${product.name} ${i + 1}`}
                    onError={() => setImgErrors((e) => ({ ...e, [i]: true }))}
                    className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Product info ── */}
        <div className="flex flex-col gap-4">

          {/* Shop link */}
          {product.shop && (
            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <Store size={13} />
              <span>{product.shop.name}</span>
            </div>
          )}

          {/* Name */}
          <h1 className="text-xl md:text-2xl font-bold text-gray-800 leading-snug">
            {product.name}
          </h1>

          {/* Rating */}
          <div className="flex items-center gap-3 flex-wrap">
            <Stars rating={product.rating} size={18} />
            <span className="text-sm text-gray-500">
              {Number(product.rating).toFixed(1)}
            </span>
            <span className="text-gray-300">|</span>
            <span className="text-sm text-gray-500">{product.numReviews} reviews</span>
            <span className="text-gray-300">|</span>
            <span className="text-sm text-gray-500">{product.sold} sold</span>
          </div>

          {/* Price */}
          <div className="bg-orange-50 rounded-xl px-5 py-4">
            <span className="text-3xl font-bold text-[#ee4d2d]">
              ₱{product.basePrice?.toLocaleString()}
            </span>
          </div>

          {/* Description */}
          {product.description && (
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-1.5">Description</p>
              <p className="text-sm text-gray-500 leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Stock status */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Availability:</span>
            {product.stock > 10 ? (
              <span className="text-sm font-medium text-green-600">✓ In Stock ({product.stock})</span>
            ) : product.stock > 0 ? (
              <span className="text-sm font-medium text-amber-600">⚠ Only {product.stock} left!</span>
            ) : (
              <span className="text-sm font-medium text-red-500">✗ Out of Stock</span>
            )}
          </div>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              {product.tags.map((tag) => (
                <span key={tag}
                  className="text-xs bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Quantity picker */}
          {product.stock > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-500 shrink-0">Quantity:</span>
              <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 hover:bg-gray-50 text-gray-600 text-lg leading-none transition-colors">
                  −
                </button>
                <span className="px-4 py-2 text-sm font-medium border-x border-gray-200 min-w-[44px] text-center">
                  {qty}
                </span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="px-3 py-2 hover:bg-gray-50 text-gray-600 text-lg leading-none transition-colors">
                  +
                </button>
              </div>
              <span className="text-xs text-gray-400">{product.stock} available</span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-col gap-2 mt-auto pt-2">
            <div className="flex gap-3">
              <button onClick={handleAddToCart} disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2
                  bg-[#ee4d2d] hover:bg-[#d4441f] text-white font-medium py-3 rounded-xl
                  transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                <ShoppingCart size={18} />
                {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
              </button>
              <button onClick={handleBuyNow} disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center gap-2
                  border-2 border-[#ee4d2d] text-[#ee4d2d] hover:bg-orange-50
                  font-medium py-3 rounded-xl transition-colors
                  disabled:opacity-40 disabled:cursor-not-allowed">
                Buy Now
              </button>
            </div>

            {/* Chat with seller */}
            {!isOwnProduct && (
              <button onClick={handleChatSeller}
                className="w-full flex items-center justify-center gap-2
                  border border-gray-200 text-gray-500 hover:border-[#ee4d2d]
                  hover:text-[#ee4d2d] py-2.5 rounded-xl transition-colors text-sm">
                <MessageCircle size={16} />
                Chat with Seller
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews section */}
      <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="font-bold text-lg mb-5">
          Customer Reviews
          <span className="text-sm font-normal text-gray-400 ml-2">
            ({product.numReviews})
          </span>
        </h2>

        <div className="flex items-start gap-8 flex-wrap">
          {/* Rating summary */}
          <div className="text-center shrink-0">
            <p className="text-6xl font-bold text-[#ee4d2d] leading-none mb-2">
              {Number(product.rating).toFixed(1)}
            </p>
            <Stars rating={product.rating} size={20} />
            <p className="text-xs text-gray-400 mt-1">out of 5</p>
          </div>

          {/* Rating bars */}
          <div className="flex-1 min-w-[180px] space-y-2">
            {[5, 4, 3, 2, 1].map((star) => {
              const pct = star === 5 ? 65
                : star === 4 ? 20
                : star === 3 ? 10
                : star === 2 ? 3 : 2;
              return (
                <div key={star} className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5 shrink-0">
                    <span className="text-xs text-gray-500 w-3">{star}</span>
                    <svg viewBox="0 0 20 20" className="w-3 h-3 fill-yellow-400">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
                    </svg>
                  </div>
                  <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-yellow-400 h-full rounded-full transition-all"
                      style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-400">
            Reviews will appear here after customers purchase and review this product.
          </p>
        </div>
      </div>

      {/* Back link */}
      <Link to="/products"
        className="inline-flex items-center gap-1.5 text-sm text-gray-400
          hover:text-[#ee4d2d] mt-6 transition-colors">
        <ChevronLeft size={15} /> Back to Products
      </Link>
    </div>
  );
}