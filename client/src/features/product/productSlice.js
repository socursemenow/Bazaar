import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

export const fetchProducts = createAsyncThunk(
  "product/fetchAll",
  async (params = {}, { rejectWithValue }) => {
    try {
      const res = await api.get("/products", { params });
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to load products");
    }
  }
);

export const fetchProductBySlug = createAsyncThunk(
  "product/fetchOne",
  async (slug, { rejectWithValue }) => {
    try {
      const res = await api.get(`/products/${slug}`);
      return res.data.product;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Product not found");
    }
  }
);

const productSlice = createSlice({
  name: "product",
  initialState: {
    items:   [],
    current: null,
    loading: false,
    error:   null,
    total:   0,
    page:    1,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending,   (s) => { s.loading = true; s.error = null; })
      .addCase(fetchProducts.fulfilled, (s, a) => {
        s.loading = false;
        s.items   = a.payload.products || [];
        s.total   = a.payload.total    || 0;
        s.page    = a.payload.page     || 1;
      })
      .addCase(fetchProducts.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
    builder
      .addCase(fetchProductBySlug.pending,   (s) => { s.loading = true; })
      .addCase(fetchProductBySlug.fulfilled, (s, a) => { s.loading = false; s.current = a.payload; })
      .addCase(fetchProductBySlug.rejected,  (s, a) => { s.loading = false; s.error = a.payload; });
  },
});

export default productSlice.reducer;