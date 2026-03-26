import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

export const createOrder = createAsyncThunk("order/create", async (data, { rejectWithValue }) => {
  try {
    const res = await api.post("/orders", data);
    return res.data.order;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Order failed");
  }
});

export const fetchMyOrders = createAsyncThunk("order/fetchMine", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/orders");
    return res.data.orders;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Failed to load orders");
  }
});

export const cancelOrder = createAsyncThunk("order/cancel", async (id, { rejectWithValue }) => {
  try {
    const res = await api.put(`/orders/${id}/cancel`);
    return res.data.order;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Cancel failed");
  }
});

const orderSlice = createSlice({
  name: "order",
  initialState: {
    orders:  [],
    current: null,
    loading: false,
    error:   null,
  },
  reducers: {
    clearCurrent: (s) => { s.current = null; },
  },
  extraReducers: (b) => {
    b
      .addCase(createOrder.pending,   (s) => { s.loading = true;  s.error = null; })
      .addCase(createOrder.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(createOrder.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
    b
      .addCase(fetchMyOrders.pending,   (s) => { s.loading = true; })
      .addCase(fetchMyOrders.fulfilled, (s, a) => { s.loading = false; s.orders = a.payload; })
      .addCase(fetchMyOrders.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
    b
      .addCase(cancelOrder.fulfilled, (s, a) => {
        s.orders = s.orders.map((o) => o._id === a.payload._id ? a.payload : o);
      });
  },
});

export const { clearCurrent } = orderSlice.actions;
export default orderSlice.reducer;