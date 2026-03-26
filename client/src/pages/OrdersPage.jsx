import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { fetchMyOrders } from "../features/order/orderSlice.js";
import Spinner from "../components/common/Spinner.jsx";

const STATUS_COLOR = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-500",
};

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.order);

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  if (loading) return <Spinner />;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📦</p>
          <p className="text-gray-500 mb-4">No orders yet</p>
          <Link to="/products" className="btn-primary inline-block px-6 py-2 rounded text-sm">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link key={order._id} to={`/orders/${order._id}`}
              className="block bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-400">Order ID</p>
                  <p className="font-mono text-sm">{order._id}</p>
                </div>
                <span className={`badge px-3 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLOR[order.orderStatus]}`}>
                  {order.orderStatus}
                </span>
              </div>

              <div className="flex gap-2 mb-3 overflow-x-auto">
                {order.items.map((item, i) => (
                  <img key={i} src={item.image || "https://placehold.co/48x48"}
                    alt={item.name} className="w-12 h-12 rounded object-cover shrink-0 border border-gray-100" />
                ))}
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">{order.items.length} item{order.items.length > 1 ? "s" : ""}</span>
                <span className="font-semibold text-[#ee4d2d]">₱{order.total?.toLocaleString()}</span>
              </div>

              <p className="text-xs text-gray-400 mt-1">
                {new Date(order.createdAt).toLocaleDateString("en-PH", { dateStyle: "long" })}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}