import { useEffect, useState, useCallback } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api.js";
import Spinner from "../components/common/Spinner.jsx";
import toast from "react-hot-toast";
import {
  LayoutDashboard, Package, ShoppingBag,
  Plus, Pencil, Trash2, AlertTriangle, Store,
} from "lucide-react";

const TABS = ["Overview", "Products", "Orders", "Shop Settings"];

// ── Stat card ─────────────────────────────────────────────────────
function StatCard({ label, value, icon, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  );
}

// ── Add / Edit product modal ──────────────────────────────────────
function ProductModal({ product, onClose, onSaved }) {
  const [form, setForm] = useState({
    name:        product?.name             || "",
    description: product?.description      || "",
    category:    product?.category         || "Electronics",
    basePrice:   product?.basePrice        || "",
    stock:       product?.stock            || "",
    tags:        product?.tags?.join(", ") || "",
  });
  const [files,    setFiles]   = useState([]);       // new File objects
  const [previews, setPreviews] = useState(product?.images || []); // shown previews
  const [saving,   setSaving]  = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onImageChange = (e) => {
    const selected = Array.from(e.target.files).slice(0, 5);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
  };

  const removePreview = (i) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== i));
    setPreviews((prev) => prev.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Always use FormData so multer can parse it correctly
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append("images", f));

      if (product) {
        await api.put(`/products/${product._id}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      toast.success(product ? "Product updated!" : "Product created!");
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save");
    } finally { setSaving(false); }
  };

  const CATEGORIES = ["Electronics","Fashion","Home & Living","Beauty","Sports","Toys","Books","Food"];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold">{product ? "Edit Product" : "Add New Product"}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">✕</button>
        </div>
        <form onSubmit={onSubmit} className="p-5 space-y-4">

          {/* Image upload */}
          <div>
            <label className="text-xs text-gray-500 block mb-2">Product Images (max 5)</label>
            <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-[#ee4d2d] hover:bg-orange-50 transition-colors">
              <span className="text-2xl mb-1">📷</span>
              <span className="text-xs text-gray-400">Click to upload images</span>
              <input type="file" multiple accept="image/*" onChange={onImageChange} className="hidden" />
            </label>
            {previews.length > 0 && (
              <div className="flex gap-2 mt-2 flex-wrap">
                {previews.map((src, i) => (
                  <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-100">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removePreview(i)}
                      className="absolute top-0 right-0 bg-black/50 text-white text-xs w-5 h-5 flex items-center justify-center rounded-bl">
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="text-xs text-gray-500 block mb-1">Product Name</label>
            <input name="name" value={form.name} onChange={onChange}
              placeholder="e.g. Wireless Earbuds" className="input" required />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={onChange}
              placeholder="Describe your product..." className="input resize-none h-20" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Category</label>
              <select name="category" value={form.category} onChange={onChange} className="input">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Base Price (₱)</label>
              <input name="basePrice" type="number" value={form.basePrice} onChange={onChange}
                placeholder="0.00" className="input" required min="1" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Stock</label>
              <input name="stock" type="number" value={form.stock} onChange={onChange}
                placeholder="0" className="input" required min="0" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Tags (comma separated)</label>
              <input name="tags" value={form.tags} onChange={onChange}
                placeholder="sale, new, trending" className="input" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 border border-gray-200 text-gray-500 py-2 rounded text-sm hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 btn-primary py-2 rounded text-sm disabled:opacity-60">
              {saving ? "Saving..." : product ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Main dashboard ─────────────────────────────────────────────────
export default function SellerDashboardPage() {
  const { user }  = useSelector((s) => s.auth);
  const navigate  = useNavigate();

  const [tab,        setTab]      = useState("Overview");
  const [shop,       setShop]     = useState(null);
  const [stats,      setStats]    = useState(null);
  const [products,   setProducts] = useState([]);
  const [orders,     setOrders]   = useState([]);
  const [loading,    setLoading]  = useState(true);
  const [modal,      setModal]    = useState(null); // null | "add" | product obj
  const [shopForm,   setShopForm] = useState({ name: "", description: "" });
  const [hasShop,    setHasShop]  = useState(true);

  // Redirect non-sellers who haven't created a shop yet
  useEffect(() => {
    if (user && user.role === "buyer") setHasShop(false);
  }, [user]);

  const loadShopData = useCallback(async () => {
    try {
      const [shopRes, statsRes, prodRes, ordRes] = await Promise.all([
        api.get("/shops/mine"),
        api.get("/shops/mine/stats"),
        api.get("/shops/mine/products"),
        api.get("/shops/mine/orders"),
      ]);
      setShop(shopRes.data.shop);
      setStats(statsRes.data.stats);
      setProducts(prodRes.data.products);
      setOrders(ordRes.data.orders);
      setShopForm({ name: shopRes.data.shop.name, description: shopRes.data.shop.description });
    } catch {
      setHasShop(false);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadShopData(); }, [loadShopData]);

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((p) => p.filter((x) => x._id !== id));
      toast.success("Product deleted");
    } catch { toast.error("Failed to delete"); }
  };

  const handleCreateShop = async (e) => {
    e.preventDefault();
    try {
      await api.post("/shops", shopForm);
      toast.success("Shop created! 🎉");
      setHasShop(true);
      loadShopData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create shop");
    }
  };

  const handleUpdateShop = async (e) => {
    e.preventDefault();
    try {
      await api.put("/shops/mine", shopForm);
      toast.success("Shop updated!");
    } catch { toast.error("Failed to update"); }
  };

  // ── No shop yet ──────────────────────────────────────────────────
  if (!hasShop) return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="bg-white rounded-xl border border-gray-100 p-8 text-center">
        <Store size={48} className="mx-auto text-[#ee4d2d] mb-4" />
        <h2 className="text-xl font-bold mb-2">Open Your Shop</h2>
        <p className="text-sm text-gray-400 mb-6">Start selling on Bazaar — it's free!</p>
        <form onSubmit={handleCreateShop} className="space-y-3 text-left">
          <div>
            <label className="text-xs text-gray-500 block mb-1">Shop Name</label>
            <input value={shopForm.name} onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })}
              placeholder="e.g. Juan's Electronics" className="input" required />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">Description</label>
            <textarea value={shopForm.description}
              onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
              placeholder="What do you sell?" className="input resize-none h-20" />
          </div>
          <button type="submit" className="btn-primary w-full py-2.5 rounded text-sm font-medium">
            Create Shop →
          </button>
        </form>
      </div>
    </div>
  );

  if (loading) return <Spinner full />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">{shop?.name}</h1>
          <p className="text-sm text-gray-400">Seller Dashboard</p>
        </div>
        <button onClick={() => setModal("add")}
          className="btn-primary flex items-center gap-2 px-4 py-2 rounded text-sm">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit mb-6 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap
              ${tab === t ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* ── Overview ── */}
      {tab === "Overview" && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Products" value={stats.products}     icon="📦" color="bg-blue-500" />
            <StatCard label="Total Orders"   value={stats.totalOrders}  icon="🛒" color="bg-[#ee4d2d]" />
            <StatCard label="Revenue"        value={`₱${stats.totalRevenue.toLocaleString()}`} icon="💰" color="bg-green-500" />
            <StatCard label="Low Stock"      value={stats.lowStock}     icon="⚠️" color="bg-amber-500" />
          </div>

          {/* Recent orders */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-semibold text-sm mb-4">Recent Orders</h2>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-6">No orders yet</p>
            ) : (
              <div className="space-y-3">
                {orders.slice(0, 5).map((order) => (
                  <div key={order._id} className="flex items-center justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="font-medium">{order.buyer?.name}</p>
                      <p className="text-xs text-gray-400">{order.items.length} item(s)</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-[#ee4d2d]">₱{order.total?.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize
                        ${order.orderStatus === "delivered" ? "bg-green-100 text-green-700"
                        : order.orderStatus === "pending"   ? "bg-yellow-100 text-yellow-700"
                        : "bg-blue-100 text-blue-700"}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Low stock warning */}
          {stats.lowStock > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3">
              <AlertTriangle size={20} className="text-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-700">
                  {stats.lowStock} product{stats.lowStock > 1 ? "s" : ""} running low on stock
                </p>
                <button onClick={() => setTab("Products")}
                  className="text-xs text-amber-600 hover:underline mt-0.5">
                  View products →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Products ── */}
      {tab === "Products" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <p className="text-sm font-medium">{products.length} Products</p>
            <button onClick={() => setModal("add")}
              className="btn-primary flex items-center gap-1.5 px-3 py-1.5 rounded text-xs">
              <Plus size={13} /> Add
            </button>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-14">
              <Package size={40} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 text-sm">No products yet</p>
              <button onClick={() => setModal("add")}
                className="btn-primary inline-block mt-3 px-5 py-2 rounded text-sm">
                Add First Product
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {products.map((p) => (
                <div key={p._id} className="flex items-center gap-4 px-4 py-3 hover:bg-gray-50 transition-colors">
                  <img src={p.images?.[0] || "https://placehold.co/48x48"}
                    alt={p.name} className="w-12 h-12 rounded object-cover border border-gray-100 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.category}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold text-[#ee4d2d]">₱{p.basePrice?.toLocaleString()}</p>
                    <p className={`text-xs ${p.stock <= 5 ? "text-red-500 font-medium" : "text-gray-400"}`}>
                      {p.stock <= 5 && "⚠ "}{p.stock} in stock
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={() => setModal(p)}
                      className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-500 transition-colors">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDeleteProduct(p._id)}
                      className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Orders ── */}
      {tab === "Orders" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <p className="text-sm font-medium">{orders.length} Orders</p>
          </div>
          {orders.length === 0 ? (
            <div className="text-center py-14">
              <ShoppingBag size={40} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 text-sm">No orders yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {orders.map((order) => (
                <div key={order._id} className="px-4 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium">{order.buyer?.name}</p>
                      <p className="text-xs text-gray-400 font-mono">{order._id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-[#ee4d2d]">₱{order.total?.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize
                        ${order.orderStatus === "delivered" ? "bg-green-100 text-green-700"
                        : order.orderStatus === "cancelled" ? "bg-red-100 text-red-500"
                        : order.orderStatus === "pending"   ? "bg-yellow-100 text-yellow-700"
                        : "bg-blue-100 text-blue-700"}`}>
                        {order.orderStatus}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <img src={item.image || "https://placehold.co/32x32"}
                          alt={item.name} className="w-8 h-8 rounded object-cover" />
                        <span className="text-xs text-gray-500">{item.name} x{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-gray-300 mt-1">
                    {new Date(order.createdAt).toLocaleDateString("en-PH", { dateStyle: "long" })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Shop Settings ── */}
      {tab === "Shop Settings" && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 max-w-lg">
          <h2 className="font-semibold mb-5">Shop Information</h2>
          <form onSubmit={handleUpdateShop} className="space-y-4">
            <div>
              <label className="text-xs text-gray-500 block mb-1">Shop Name</label>
              <input value={shopForm.name} onChange={(e) => setShopForm({ ...shopForm, name: e.target.value })}
                className="input" required />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Description</label>
              <textarea value={shopForm.description}
                onChange={(e) => setShopForm({ ...shopForm, description: e.target.value })}
                className="input resize-none h-24" />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">Shop Slug</label>
              <input value={shop?.slug || ""} disabled className="input opacity-50 cursor-not-allowed" />
            </div>
            <button type="submit" className="btn-primary px-6 py-2.5 rounded text-sm">
              Save Changes
            </button>
          </form>
        </div>
      )}

      {/* Add/Edit modal */}
      {modal && (
        <ProductModal
          product={modal === "add" ? null : modal}
          onClose={() => setModal(null)}
          onSaved={loadShopData}
        />
      )}
    </div>
  );
}