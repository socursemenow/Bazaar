import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMyOrders } from "../features/order/orderSlice.js";
import Spinner from "../components/common/Spinner.jsx";
import { Package, MapPin, User, ChevronRight } from "lucide-react";

const TABS = ["Orders", "Addresses", "Account"];

const STATUS_COLOR = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-500",
};

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user }            = useSelector((s) => s.auth);
  const { orders, loading } = useSelector((s) => s.order);
  const [tab, setTab]       = useState("Orders");

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Profile header */}
      <div className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-5 mb-6">
        <div className="w-16 h-16 rounded-full bg-[#ee4d2d] text-white flex items-center justify-center text-2xl font-bold shrink-0">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-lg">{user?.name}</p>
          <p className="text-sm text-gray-400">{user?.email}</p>
          <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-orange-100 text-orange-600 capitalize">
            {user?.role}
          </span>
        </div>
        <div className="hidden sm:grid grid-cols-2 gap-4 text-center">
          <div className="bg-gray-50 rounded-lg px-4 py-2">
            <p className="text-lg font-bold text-[#ee4d2d]">{orders.length}</p>
            <p className="text-xs text-gray-400">Orders</p>
          </div>
          <div className="bg-gray-50 rounded-lg px-4 py-2">
            <p className="text-lg font-bold text-[#ee4d2d]">
              {orders.filter((o) => o.orderStatus === "delivered").length}
            </p>
            <p className="text-xs text-gray-400">Delivered</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-gray-100 rounded-lg p-1 w-fit">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors
              ${tab === t ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Orders tab */}
      {tab === "Orders" && (
        <div>
          {loading ? <Spinner /> : orders.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
              <Package size={40} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 text-sm">No orders yet</p>
              <Link to="/products" className="btn-primary inline-block mt-3 px-5 py-2 rounded text-sm">
                Shop Now
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <Link key={order._id} to={`/orders/${order._id}`}
                  className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
                  {/* Thumbnails */}
                  <div className="flex gap-1.5 shrink-0">
                    {order.items.slice(0, 3).map((item, i) => (
                      <img key={i} src={item.image || "https://placehold.co/44x44"}
                        alt={item.name} className="w-11 h-11 rounded object-cover border border-gray-100" />
                    ))}
                    {order.items.length > 3 && (
                      <div className="w-11 h-11 rounded bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                        +{order.items.length - 3}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`badge text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLOR[order.orderStatus]}`}>
                        {order.orderStatus}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("en-PH")}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 truncate">
                      {order.items.map((i) => i.name).join(", ")}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-semibold text-[#ee4d2d] text-sm">₱{order.total?.toLocaleString()}</p>
                    <ChevronRight size={14} className="text-gray-300 ml-auto mt-1" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Addresses tab */}
      {tab === "Addresses" && (
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          {user?.address?.length > 0 ? (
            <div className="space-y-3">
              {user.address.map((addr, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-lg border border-gray-100">
                  <MapPin size={16} className="text-[#ee4d2d] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-medium">{addr.label || `Address ${i + 1}`}</p>
                    <p className="text-sm text-gray-500">
                      {addr.street}, {addr.city}, {addr.province} {addr.zip}
                    </p>
                    {addr.isDefault && (
                      <span className="text-xs bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full mt-1 inline-block">
                        Default
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              <MapPin size={36} className="mx-auto text-gray-200 mb-3" />
              <p className="text-gray-400 text-sm">No saved addresses yet</p>
              <p className="text-xs text-gray-300 mt-1">Addresses are saved when you place an order</p>
            </div>
          )}
        </div>
      )}

      {/* Account tab */}
      {tab === "Account" && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <div>
            <label className="text-xs text-gray-400 block mb-1">Full Name</label>
            <p className="text-sm font-medium">{user?.name}</p>
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Email</label>
            <p className="text-sm font-medium">{user?.email}</p>
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Role</label>
            <p className="text-sm font-medium capitalize">{user?.role}</p>
          </div>
          <div>
            <label className="text-xs text-gray-400 block mb-1">Member Since</label>
            <p className="text-sm font-medium">
              {user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-PH", { dateStyle: "long" })
                : "—"}
            </p>
          </div>
          {user?.role === "buyer" && (
            <div className="pt-2 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-2">Want to sell on Bazaar?</p>
              <button className="btn-outline px-4 py-2 rounded text-sm">Become a Seller</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}