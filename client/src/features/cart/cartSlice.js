import { createSlice } from "@reduxjs/toolkit";

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [], },
  reducers: {
    addToCart: (state, { payload }) => {
      const existing = state.items.find(
        (i) => i._id === payload._id && i.variant === payload.variant
      );
      if (existing) existing.quantity += payload.quantity || 1;
      else state.items.push({ ...payload, quantity: payload.quantity || 1 });
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter(
        (i) => !(i._id === payload._id && i.variant === payload.variant)
      );
    },
    updateQuantity: (state, { payload }) => {
      const item = state.items.find(
        (i) => i._id === payload._id && i.variant === payload.variant
      );
      if (item) item.quantity = payload.quantity;
    },
    clearCart: (state) => { state.items = []; },
  },
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.basePrice * i.quantity, 0);
export const selectCartCount = (state) =>
  state.cart.items.reduce((sum, i) => sum + i.quantity, 0);
export default cartSlice.reducer;