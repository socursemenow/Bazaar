import { useSelector, useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { removeFromCart, updateQuantity, selectCartTotal } from "../features/cart/cartSlice.js";

export default function CartPage() {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const items     = useSelector((s) => s.cart.items);
  const total     = useSelector(selectCartTotal);

  if (items.length === 0) return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <p className="text-5xl mb-4">🛒</p>
      <p className="text-gray-500 mb-4">Your cart is empty</p>
      <Link to="/products" className="btn-primary inline-block px-6 py-2 rounded text-sm">
        Start Shopping
      </Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-xl font-semibold mb-6">My Cart ({items.length})</h1>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id + item.variant}
            className="bg-white rounded-lg border border-gray-100 p-4 flex gap-4 items-center">
            <img src={item.images?.[0] || "https://placehold.co/80x80"}
              alt={item.name} className="w-20 h-20 object-cover rounded" />
            <div className="flex-1">
              <p className="font-medium text-sm">{item.name}</p>
              {item.variant && <p className="text-xs text-gray-400">{item.variant}</p>}
              <p className="text-[#ee4d2d] font-semibold mt-1">
                ₱{item.basePrice?.toLocaleString()}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch(updateQuantity({ ...item, quantity: Math.max(1, item.quantity - 1) }))}
                className="w-7 h-7 rounded border border-gray-200 text-sm hover:bg-gray-50">−</button>
              <span className="text-sm w-6 text-center">{item.quantity}</span>
              <button
                onClick={() => dispatch(updateQuantity({ ...item, quantity: item.quantity + 1 }))}
                className="w-7 h-7 rounded border border-gray-200 text-sm hover:bg-gray-50">+</button>
            </div>
            <button onClick={() => dispatch(removeFromCart(item))}
              className="text-gray-400 hover:text-red-500 text-sm ml-2">✕</button>
          </div>
        ))}
      </div>

      <div className="mt-6 bg-white rounded-lg border border-gray-100 p-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">Total</p>
          <p className="text-xl font-bold text-[#ee4d2d]">₱{total.toLocaleString()}</p>
        </div>
        <button
          onClick={() => navigate("/checkout")}
          className="btn-primary px-8 py-2.5 rounded text-sm font-medium">
          Checkout
        </button>
      </div>
    </div>
  );
}