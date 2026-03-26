import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import {
  ShoppingCart, Search, User, LogOut,
  Menu, X, Package, LayoutDashboard, MessageCircle,
} from "lucide-react";
import { logout } from "../../features/auth/authSlice.js";
import { selectCartCount } from "../../features/cart/cartSlice.js";
import NotificationBell from "../common/NotificationBell.jsx";
import toast from "react-hot-toast";

const CATEGORIES = [
  "All Categories","Electronics","Fashion",
  "Home & Living","Beauty","Sports","Toys","Books",
];

export default function Navbar() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { user }  = useSelector((s) => s.auth);
  const cartCount = useSelector(selectCartCount);
  const [query,    setQuery]  = useState("");
  const [menuOpen, setMenu]   = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/products?search=${query.trim()}`);
  };

  const handleLogout = async () => {
    await dispatch(logout());
    toast.success("Logged out!");
    navigate("/");
  };

  return (
    <header className="bg-[#ee4d2d] text-white sticky top-0 z-50 shadow-md">

      {/* ── Main bar ── */}
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">

        {/* Logo */}
        <Link to="/" className="text-2xl font-bold tracking-tight shrink-0">Bazaar</Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 flex max-w-2xl">
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, shops..."
            className="flex-1 px-4 py-2 text-sm text-gray-800 rounded-l outline-none" />
          <button type="submit"
            className="bg-[#f05d3a] hover:bg-[#d4441f] px-4 py-2 rounded-r transition-colors">
            <Search size={18} />
          </button>
        </form>

        {/* Desktop nav icons */}
        <nav className="hidden md:flex items-center gap-4 shrink-0">

          {/* Cart */}
          <Link to="/cart" className="relative hover:opacity-80 transition-opacity">
            <ShoppingCart size={22} />
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-white text-[#ee4d2d] text-xs font-bold
                w-4 h-4 rounded-full flex items-center justify-center leading-none">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <>
              {/* Notification bell */}
              <NotificationBell />

              {/* Chat */}
              <Link to="/chat" className="hover:opacity-80 transition-opacity" title="Messages">
                <MessageCircle size={20} />
              </Link>

              {/* Orders */}
              <Link to="/orders" className="hover:opacity-80 transition-opacity" title="My Orders">
                <Package size={20} />
              </Link>

              {/* Profile */}
              <Link to="/profile" className="flex items-center gap-1.5 hover:opacity-80 text-sm">
                <User size={18} />
                <span className="max-w-[80px] truncate">{user.name}</span>
              </Link>

              {/* Logout */}
              <button onClick={handleLogout} className="hover:opacity-80 transition-opacity" title="Logout">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3 text-sm">
              <Link to="/login"    className="hover:underline">Login</Link>
              <span className="opacity-50">|</span>
              <Link to="/register" className="hover:underline">Register</Link>
            </div>
          )}
        </nav>

        {/* Mobile toggle */}
        <button className="md:hidden ml-auto" onClick={() => setMenu(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* ── Mobile menu ── */}
      {menuOpen && (
        <div className="md:hidden bg-[#d94426] px-4 pb-4 flex flex-col gap-3 text-sm">
          <Link to="/cart" onClick={() => setMenu(false)} className="flex items-center gap-2 py-1">
            <ShoppingCart size={16} /> Cart {cartCount > 0 && `(${cartCount})`}
          </Link>
          {user ? (
            <>
              <Link to="/chat"    onClick={() => setMenu(false)} className="flex items-center gap-2 py-1">
                <MessageCircle size={16} /> Messages
              </Link>
              <Link to="/orders"  onClick={() => setMenu(false)} className="flex items-center gap-2 py-1">
                <Package size={16} /> My Orders
              </Link>
              <Link to="/seller"  onClick={() => setMenu(false)} className="flex items-center gap-2 py-1">
                <LayoutDashboard size={16} /> Seller Dashboard
              </Link>
              <Link to="/profile" onClick={() => setMenu(false)} className="flex items-center gap-2 py-1">
                <User size={16} /> {user.name}
              </Link>
              <button onClick={() => { handleLogout(); setMenu(false); }}
                className="flex items-center gap-2 py-1 text-left">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    onClick={() => setMenu(false)} className="py-1">Login</Link>
              <Link to="/register" onClick={() => setMenu(false)} className="py-1">Register</Link>
            </>
          )}
        </div>
      )}

      {/* ── Category bar ── */}
      <div className="bg-[#d94426] hidden md:block">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between">
          <div className="flex gap-6 text-xs overflow-x-auto">
            {CATEGORIES.map((c) => (
              <Link key={c} to={`/products?category=${c}`}
                className="hover:underline whitespace-nowrap opacity-90 hover:opacity-100">
                {c}
              </Link>
            ))}
          </div>
          {user && (
            <div className="flex items-center gap-3 ml-6 shrink-0">
              <Link to="/seller"
                className="text-xs flex items-center gap-1 opacity-90 hover:opacity-100 whitespace-nowrap">
                <LayoutDashboard size={12} /> Seller Dashboard
              </Link>
              {user.role === "admin" && (
                <Link to="/admin"
                  className="text-xs flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded whitespace-nowrap">
                  ⚙️ Admin
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}