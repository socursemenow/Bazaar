import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams, Link } from "react-router-dom";
import { fetchProducts } from "../features/product/productSlice.js";
import { addToCart } from "../features/cart/cartSlice.js";
import Spinner from "../components/common/Spinner.jsx";
import toast from "react-hot-toast";

const CATEGORIES = ["All Categories","Electronics","Fashion","Home & Living","Beauty","Sports","Toys","Books","Food"];
const SORTS = [
  { label: "Newest",       value: "createdAt"  },
  { label: "Price: Low",   value: "price_asc"  },
  { label: "Price: High",  value: "price_desc" },
  { label: "Top Rated",    value: "rating"     },
  { label: "Best Selling", value: "sold"       },
];

function StarRating({ rating }) {
  return (
    <span className="text-yellow-400 text-xs">
      {"★".repeat(Math.round(rating))}{"☆".repeat(5 - Math.round(rating))}
    </span>
  );
}

function ProductCard({ product }) {
  const dispatch = useDispatch();
  const handleAdd = (e) => {
    e.preventDefault();
    dispatch(addToCart(product));
    toast.success("Added to cart!");
  };
  return (
    <Link to={`/products/${product.slug}`}
      className="card rounded-lg overflow-hidden flex flex-col group">
      <div className="relative overflow-hidden bg-gray-100 h-44">
        <img src={product.images?.[0] || "https://placehold.co/300x200"}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        {product.sold > 100 && (
          <span className="absolute top-2 left-2 bg-[#ee4d2d] text-white text-xs px-2 py-0.5 rounded">
            Bestseller
          </span>
        )}
      </div>
      <div className="p-3 flex flex-col flex-1">
        <p className="text-sm text-gray-700 line-clamp-2 flex-1">{product.name}</p>
        <div className="mt-2 flex items-center justify-between gap-1">
          <span className="text-[#ee4d2d] font-semibold text-sm">
            ₱{product.basePrice?.toLocaleString()}
          </span>
          <StarRating rating={product.rating} />
        </div>
        <p className="text-xs text-gray-400 mt-0.5">{product.numReviews} reviews</p>
        <button onClick={handleAdd}
          className="mt-2 w-full bg-[#ee4d2d] hover:bg-[#d4441f] text-white text-xs py-1.5 rounded transition-colors">
          Add to Cart
        </button>
      </div>
    </Link>
  );
}

export default function ProductsPage() {
  const dispatch = useDispatch();
  const { items: products, loading, total, pages } = useSelector((s) => s.product);
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get("category") || "All Categories";
  const sort     = searchParams.get("sort")     || "createdAt";
  const search   = searchParams.get("search")   || "";
  const page     = Number(searchParams.get("page") || 1);

  const setParam = (key, val) => {
    const p = new URLSearchParams(searchParams);
    p.set(key, val);
    if (key !== "page") p.set("page", "1");
    setSearchParams(p);
  };

  useEffect(() => {
    dispatch(fetchProducts({
      category: category === "All Categories" ? undefined : category,
      sort, search, page,
    }));
  }, [category, sort, search, page, dispatch]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
      {/* Sidebar filters */}
      <aside className="hidden md:block w-48 shrink-0">
        <p className="font-semibold text-sm mb-3">Categories</p>
        <ul className="space-y-1">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <button onClick={() => setParam("category", c)}
                className={`w-full text-left text-sm px-3 py-1.5 rounded transition-colors
                  ${category === c ? "bg-[#ee4d2d] text-white" : "hover:bg-gray-100 text-gray-600"}`}>
                {c}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
          <p className="text-sm text-gray-500">
            {search && <span>Results for "<b>{search}</b>" · </span>}
            <b>{total}</b> products
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500">Sort:</span>
            {SORTS.map((s) => (
              <button key={s.value} onClick={() => setParam("sort", s.value)}
                className={`text-xs px-3 py-1.5 rounded border transition-colors
                  ${sort === s.value
                    ? "bg-[#ee4d2d] text-white border-[#ee4d2d]"
                    : "border-gray-200 text-gray-600 hover:border-[#ee4d2d]"}`}>
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? <Spinner /> : (
          <>
            {products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-4xl mb-3">🔍</p>
                <p className="text-gray-500">No products found</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {products.map((p) => <ProductCard key={p._id} product={p} />)}
              </div>
            )}

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex justify-center gap-2 mt-8">
                {Array.from({ length: pages }).map((_, i) => (
                  <button key={i} onClick={() => setParam("page", i + 1)}
                    className={`w-8 h-8 rounded text-sm
                      ${page === i + 1
                        ? "bg-[#ee4d2d] text-white"
                        : "border border-gray-200 hover:border-[#ee4d2d] text-gray-600"}`}>
                    {i + 1}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}