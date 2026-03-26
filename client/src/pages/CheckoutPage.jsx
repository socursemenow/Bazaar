import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, Link } from "react-router-dom";
import { createOrder } from "../features/order/orderSlice.js";
import { clearCart, selectCartTotal } from "../features/cart/cartSlice.js";
import toast from "react-hot-toast";
import { MapPin, CreditCard, ShoppingBag, Tag } from "lucide-react";

const PAYMENT_METHODS = [
  { value: "cod",   label: "Cash on Delivery", icon: "💵" },
  { value: "gcash", label: "GCash",             icon: "📱" },
  { value: "card",  label: "Credit / Debit Card", icon: "💳" },
];

export default function CheckoutPage() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const items     = useSelector((s) => s.cart.items);
  const subtotal  = useSelector(selectCartTotal);
  const { loading } = useSelector((s) => s.order);

  const [address, setAddress] = useState({
    street: "", city: "", province: "", zip: "",
  });
  const [paymentMethod, setPayment] = useState("cod");
  const [voucher, setVoucher]       = useState("");
  const [voucherApplied, setApplied] = useState(false);
  const [notes, setNotes]           = useState("");

  const shippingFee = 50;
  const discount    = voucherApplied ? 50 : 0;
  const total       = subtotal + shippingFee - discount;

  const applyVoucher = () => {
    if (voucher.trim().toUpperCase() === "BAZAAR50") {
      setApplied(true);
      toast.success("Voucher applied! ₱50 off 🎉");
    } else {
      toast.error("Invalid voucher code");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.street || !address.city || !address.province || !address.zip)
      return toast.error("Please fill in your complete address");
    if (!items.length)
      return toast.error("Your cart is empty");

    const result = await dispatch(createOrder({
      items: items.map((i) => ({ _id: i._id, quantity: i.quantity, variant: i.variant })),
      shippingAddress: address,
      paymentMethod,
      voucher: voucherApplied ? voucher : "",
      notes,
    }));

    if (createOrder.fulfilled.match(result)) {
      dispatch(clearCart());
      toast.success("Order placed! 🎉");
      navigate(`/orders/${result.payload._id}`);
    } else {
      toast.error(result.payload || "Order failed");
    }
  };

  if (!items.length) return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <p className="text-5xl mb-4">🛒</p>
      <p className="text-gray-500 mb-4">Your cart is empty</p>
      <Link to="/products" className="btn-primary inline-block px-6 py-2 rounded text-sm">Shop Now</Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left — Address + Payment */}
        <div className="lg:col-span-2 space-y-5">

          {/* Shipping address */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-medium mb-4 flex items-center gap-2 text-sm">
              <MapPin size={16} className="text-[#ee4d2d]" /> Shipping Address
            </h2>
            <div className="grid grid-cols-1 gap-3">
              <input value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })}
                placeholder="Street address / Barangay" className="input" required />
              <div className="grid grid-cols-2 gap-3">
                <input value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="City / Municipality" className="input" required />
                <input value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })}
                  placeholder="Province" className="input" required />
              </div>
              <input value={address.zip} onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                placeholder="ZIP Code" className="input w-40" required />
            </div>
          </div>

          {/* Payment method */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-medium mb-4 flex items-center gap-2 text-sm">
              <CreditCard size={16} className="text-[#ee4d2d]" /> Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {PAYMENT_METHODS.map((m) => (
                <button key={m.value} type="button" onClick={() => setPayment(m.value)}
                  className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-colors text-sm
                    ${paymentMethod === m.value
                      ? "border-[#ee4d2d] bg-orange-50"
                      : "border-gray-200 hover:border-gray-300"}`}>
                  <span className="text-xl">{m.icon}</span>
                  <span className={paymentMethod === m.value ? "font-medium text-[#ee4d2d]" : "text-gray-600"}>
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
            {paymentMethod !== "cod" && (
              <p className="text-xs text-gray-400 mt-3">
                ℹ️ {paymentMethod === "gcash" ? "GCash" : "Card"} payment is in sandbox mode for demo purposes.
              </p>
            )}
          </div>

          {/* Voucher */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-medium mb-4 flex items-center gap-2 text-sm">
              <Tag size={16} className="text-[#ee4d2d]" /> Voucher Code
            </h2>
            <div className="flex gap-2">
              <input value={voucher} onChange={(e) => setVoucher(e.target.value.toUpperCase())}
                placeholder="Enter code e.g. BAZAAR50" className="input flex-1"
                disabled={voucherApplied} />
              <button type="button" onClick={applyVoucher} disabled={voucherApplied}
                className="btn-outline px-4 py-2 rounded text-sm disabled:opacity-50">
                {voucherApplied ? "Applied ✓" : "Apply"}
              </button>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h2 className="font-medium mb-3 text-sm">Order Notes (optional)</h2>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Any special instructions for your order..."
              className="input resize-none h-20" />
          </div>
        </div>

        {/* Right — Order summary */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-100 p-5 sticky top-24">
            <h2 className="font-medium mb-4 flex items-center gap-2 text-sm">
              <ShoppingBag size={16} className="text-[#ee4d2d]" /> Order Summary
            </h2>

            {/* Items */}
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item._id + item.variant} className="flex gap-2 items-center">
                  <img src={item.images?.[0] || "https://placehold.co/40x40"}
                    alt={item.name} className="w-10 h-10 rounded object-cover shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-700 truncate">{item.name}</p>
                    <p className="text-xs text-gray-400">x{item.quantity}</p>
                  </div>
                  <p className="text-xs font-medium shrink-0">
                    ₱{(item.basePrice * item.quantity).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>₱{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>Shipping</span>
                <span>₱{shippingFee}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Voucher discount</span>
                  <span>−₱{discount}</span>
                </div>
              )}
              <div className="flex justify-between font-semibold text-base pt-2 border-t border-gray-100">
                <span>Total</span>
                <span className="text-[#ee4d2d]">₱{total.toLocaleString()}</span>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="mt-4 w-full btn-primary py-3 rounded font-medium text-sm disabled:opacity-60">
              {loading ? "Placing order..." : "Place Order"}
            </button>

            <Link to="/cart" className="block text-center text-xs text-gray-400 hover:text-[#ee4d2d] mt-3">
              ← Back to cart
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}