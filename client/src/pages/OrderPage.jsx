import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../services/api.js";
import { useState } from "react";
import Spinner from "../components/common/Spinner.jsx";
import { cancelOrder } from "../features/order/orderSlice.js";
import toast from "react-hot-toast";

const STATUS_STEPS = ["pending","confirmed","shipped","delivered"];
const STATUS_COLOR = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  shipped:   "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-600",
};

export default function OrderPage() {
  const { id }    = useParams();
  const dispatch  = useDispatch();
  const [order, setOrder]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then((r) => setOrder(r.data.order))
      .catch(() => toast.error("Order not found"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancel = async () => {
    const res = await dispatch(cancelOrder(id));
    if (cancelOrder.fulfilled.match(res)) {
      setOrder(res.payload);
      toast.success("Order cancelled");
    } else {
      toast.error(res.payload);
    }
  };

  if (loading) return <Spinner full />;
  if (!order)  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <p className="text-5xl mb-4">😕</p>
      <p className="text-gray-500">Order not found</p>
      <Link to="/orders" className="btn-primary inline-block mt-4 px-6 py-2 rounded text-sm">My Orders</Link>
    </div>
  );

  const stepIdx = STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <div className="flex items-start justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs text-gray-400 mb-1">Order ID</p>
            <p className="font-mono text-sm font-medium">{order._id}</p>
            <p className="text-xs text-gray-400 mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString("en-PH", { dateStyle: "long" })}
            </p>
          </div>
          <span className={`badge px-3 py-1 rounded-full text-xs font-medium capitalize ${STATUS_COLOR[order.orderStatus]}`}>
            {order.orderStatus}
          </span>
        </div>

        {/* Progress bar (not shown for cancelled) */}
        {order.orderStatus !== "cancelled" && (
          <div className="mt-5">
            <div className="flex items-center gap-0">
              {STATUS_STEPS.map((step, i) => (
                <div key={step} className="flex items-center flex-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0
                    ${i <= stepIdx ? "bg-[#ee4d2d] text-white" : "bg-gray-100 text-gray-400"}`}>
                    {i < stepIdx ? "✓" : i + 1}
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-1 ${i < stepIdx ? "bg-[#ee4d2d]" : "bg-gray-100"}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-1">
              {STATUS_STEPS.map((s) => (
                <span key={s} className="text-xs text-gray-400 capitalize">{s}</span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="font-medium text-sm mb-4">Items Ordered</h2>
        <div className="space-y-4">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-3 items-center">
              <img src={item.image || "https://placehold.co/60x60"}
                alt={item.name} className="w-14 h-14 object-cover rounded" />
              <div className="flex-1">
                <p className="text-sm font-medium">{item.name}</p>
                {item.variant && <p className="text-xs text-gray-400">{item.variant}</p>}
                <p className="text-xs text-gray-400">x{item.quantity}</p>
              </div>
              <p className="text-sm font-medium text-[#ee4d2d]">
                ₱{(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Shipping + Payment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-medium text-sm mb-3">Shipping Address</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            {order.shippingAddress.street}<br />
            {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.zip}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 p-5">
          <h2 className="font-medium text-sm mb-3">Payment</h2>
          <p className="text-sm text-gray-600 capitalize">{order.paymentMethod}</p>
          <span className={`badge mt-2 px-2 py-0.5 rounded text-xs ${
            order.paymentStatus === "paid" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
          }`}>
            {order.paymentStatus}
          </span>
        </div>
      </div>

      {/* Total */}
      <div className="bg-white rounded-xl border border-gray-100 p-5">
        <h2 className="font-medium text-sm mb-4">Order Summary</h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Subtotal</span><span>₱{order.subtotal?.toLocaleString()}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>Shipping</span><span>₱{order.shippingFee}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span><span>−₱{order.discount}</span>
            </div>
          )}
          <div className="flex justify-between font-semibold text-base border-t border-gray-100 pt-2">
            <span>Total</span>
            <span className="text-[#ee4d2d]">₱{order.total?.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <Link to="/orders" className="btn-outline px-5 py-2 rounded text-sm">← My Orders</Link>
        {["pending","confirmed"].includes(order.orderStatus) && (
          <button onClick={handleCancel}
            className="px-5 py-2 rounded text-sm border border-red-300 text-red-500 hover:bg-red-50 transition-colors">
            Cancel Order
          </button>
        )}
      </div>
    </div>
  );
}