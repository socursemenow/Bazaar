import { useEffect, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import api from "../services/api.js";
import Spinner from "../components/common/Spinner.jsx";
import toast from "react-hot-toast";
import { Users, Package, ShoppingBag, Store, TrendingUp, Trash2, CheckCircle, XCircle } from "lucide-react";

const TABS = ["Overview", "Users", "Orders", "Products"];

const ORDER_STATUSES = ["pending","confirmed","shipped","delivered","cancelled"];

const STATUS_COLOR = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-500",
};

const ROLE_COLOR = {
  buyer:  "bg-gray-100 text-gray-600",
  seller: "bg-blue-100 text-blue-600",
  admin:  "bg-red-100 text-red-600",
};

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold">{value}</p>
        <p className="text-xs text-gray-400">{label}</p>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { user } = useSelector((s) => s.auth);

  // Guard — only admins
  if (user && user.role !== "admin") return <Navigate to="/" replace />;

  const [tab,      setTab]     = useState("Overview");
  const [stats,    setStats]   = useState(null);
  const [users,    setUsers]   = useState([]);
  const [orders,   setOrders]  = useState([]);
  const [products, setProducts]= useState([]);
  const [loading,  setLoading] = useState(true);
  const [search,   setSearch]  = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, uRes, oRes, pRes] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/users"),
        api.get("/admin/orders"),
        api.get("/admin/products"),
      ]);
      setStats(sRes.data.stats);
      setUsers(uRes.data.users);
      setOrders(oRes.data.orders);
      setProducts(pRes.data.products);
    } catch {
      toast.error("Failed to load admin data");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const handleDeleteUser = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((u) => u.filter((x) => x._id !== id));
      toast.success("User deleted");
    } catch { toast.error("Failed to delete user"); }
  };

  const handleRoleChange = async (id, role) => {
    try {
      const res = await api.put(`/admin/users/${id}`, { role });
      setUsers((u) => u.map((x) => x._id === id ? res.data.user : x));
      toast.success("Role updated");
    } catch { toast.error("Failed to update role"); }
  };

  const handleOrderStatus = async (id, orderStatus) => {
    try {
      const res = await api.put(`/admin/orders/${id}`, { orderStatus });
      setOrders((o) => o.map((x) => x._id === id ? res.data.order : x));
      toast.success("Order status updated");
    } catch { toast.error("Failed to update order"); }
  };

  const handleApprove = async (id, isApproved) => {
    try {
      await api.put(`/admin/products/${id}/approve`, { isApproved });
      setProducts((p) => p.map((x) => x._id === id ? { ...x, isApproved } : x));
      toast.success(isApproved ? "Product approved" : "Product hidden");
    } catch { toast.error("Failed to update product"); }
  };

  const filteredUsers   = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );
  const filteredOrders  = orders.filter((o) =>
    statusFilter ? o.orderStatus === statusFilter : true
  );

  if (loading) return <Spinner full />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <p className="text-sm text-gray-400">Bazaar site management</p>
        </div>
        <span className="text-xs bg-red-100 text-red-600 px-3 py-1 rounded-full font-medium">Admin</span>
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
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard label="Total Users"    value={stats.users}    icon={Users}      color="bg-blue-500" />
            <StatCard label="Products"       value={stats.products} icon={Package}    color="bg-[#ee4d2d]" />
            <StatCard label="Orders"         value={stats.orders}   icon={ShoppingBag} color="bg-purple-500" />
            <StatCard label="Shops"          value={stats.shops}    icon={Store}      color="bg-amber-500" />
            <StatCard label="Total Revenue"  value={`₱${stats.revenue.toLocaleString()}`} icon={TrendingUp} color="bg-green-500" />
          </div>

          {/* Recent orders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h2 className="font-semibold text-sm mb-4">Recent Orders</h2>
              <div className="space-y-3">
                {orders.slice(0, 6).map((o) => (
                  <div key={o._id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium">{o.buyer?.name}</p>
                      <p className="text-xs text-gray-400">{new Date(o.createdAt).toLocaleDateString("en-PH")}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-[#ee4d2d]">₱{o.total?.toLocaleString()}</p>
                      <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[o.orderStatus]}`}>
                        {o.orderStatus}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent users */}
            <div className="bg-white rounded-xl border border-gray-100 p-5">
              <h2 className="font-semibold text-sm mb-4">Recent Users</h2>
              <div className="space-y-3">
                {users.slice(0, 6).map((u) => (
                  <div key={u._id} className="flex items-center gap-3 text-sm">
                    <div className="w-8 h-8 rounded-full bg-[#ee4d2d] text-white flex items-center justify-center text-xs font-bold shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{u.name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${ROLE_COLOR[u.role]}`}>
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Users ── */}
      {tab === "Users" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3">
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="input flex-1 max-w-xs text-sm" />
            <span className="text-xs text-gray-400">{filteredUsers.length} users</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-400 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">User</th>
                  <th className="text-left px-4 py-3">Email</th>
                  <th className="text-left px-4 py-3">Role</th>
                  <th className="text-left px-4 py-3">Joined</th>
                  <th className="text-left px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-[#ee4d2d] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-medium truncate max-w-[120px]">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500 truncate max-w-[160px]">{u.email}</td>
                    <td className="px-4 py-3">
                      <select value={u.role} onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="text-xs border border-gray-200 rounded px-2 py-1 bg-white">
                        <option value="buyer">buyer</option>
                        <option value="seller">seller</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(u.createdAt).toLocaleDateString("en-PH")}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleDeleteUser(u._id)}
                        className="p-1.5 rounded hover:bg-red-50 text-gray-300 hover:text-red-500 transition-colors">
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Orders ── */}
      {tab === "Orders" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium">Filter:</span>
            {["", ...ORDER_STATUSES].map((s) => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors capitalize
                  ${statusFilter === s
                    ? "bg-[#ee4d2d] text-white border-[#ee4d2d]"
                    : "border-gray-200 text-gray-500 hover:border-gray-300"}`}>
                {s || "All"}
              </button>
            ))}
            <span className="text-xs text-gray-400 ml-auto">{filteredOrders.length} orders</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-400 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Order ID</th>
                  <th className="text-left px-4 py-3">Buyer</th>
                  <th className="text-left px-4 py-3">Total</th>
                  <th className="text-left px-4 py-3">Payment</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {filteredOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-gray-400 max-w-[120px] truncate">
                      {o._id}
                    </td>
                    <td className="px-4 py-3 font-medium">{o.buyer?.name}</td>
                    <td className="px-4 py-3 font-semibold text-[#ee4d2d]">
                      ₱{o.total?.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 capitalize text-gray-500">{o.paymentMethod}</td>
                    <td className="px-4 py-3">
                      <select value={o.orderStatus}
                        onChange={(e) => handleOrderStatus(o._id, e.target.value)}
                        className="text-xs border border-gray-200 rounded px-2 py-1 bg-white capitalize">
                        {ORDER_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(o.createdAt).toLocaleDateString("en-PH")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Products ── */}
      {tab === "Products" && (
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100">
            <span className="text-sm font-medium">{products.length} Products</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-400 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Product</th>
                  <th className="text-left px-4 py-3">Shop</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-left px-4 py-3">Price</th>
                  <th className="text-left px-4 py-3">Stock</th>
                  <th className="text-left px-4 py-3">Approved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <img src={p.images?.[0] || "https://placehold.co/36x36"}
                          alt={p.name} className="w-9 h-9 rounded object-cover border border-gray-100 shrink-0" />
                        <span className="font-medium truncate max-w-[140px]">{p.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-500">{p.shop?.name}</td>
                    <td className="px-4 py-3 text-gray-500">{p.category}</td>
                    <td className="px-4 py-3 font-semibold text-[#ee4d2d]">
                      ₱{p.basePrice?.toLocaleString()}
                    </td>
                    <td className={`px-4 py-3 font-medium ${p.stock <= 5 ? "text-red-500" : "text-gray-600"}`}>
                      {p.stock}
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleApprove(p._id, !p.isApproved)}
                        className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full transition-colors
                          ${p.isApproved
                            ? "bg-green-100 text-green-600 hover:bg-red-50 hover:text-red-500"
                            : "bg-red-100 text-red-500 hover:bg-green-50 hover:text-green-600"}`}>
                        {p.isApproved
                          ? <><CheckCircle size={12} /> Approved</>
                          : <><XCircle size={12} /> Hidden</>}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}