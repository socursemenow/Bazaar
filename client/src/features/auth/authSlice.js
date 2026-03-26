import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api.js";

// ── Async thunks ──────────────────────────────────────────────────
export const register = createAsyncThunk("auth/register", async (data, { rejectWithValue }) => {
  try {
    const res = await api.post("/auth/register", data);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Registration failed");
  }
});

export const login = createAsyncThunk("auth/login", async (data, { rejectWithValue }) => {
  try {
    const res = await api.post("/auth/login", data);
    return res.data.user;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || "Login failed");
  }
});

export const logout = createAsyncThunk("auth/logout", async () => {
  await api.post("/auth/logout");
});

export const getMe = createAsyncThunk("auth/getMe", async (_, { rejectWithValue }) => {
  try {
    const res = await api.get("/auth/me");
    return res.data.user;
  } catch {
    return rejectWithValue(null);
  }
});

// ── Slice ─────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: "auth",
  initialState: {
    user:    null,
    loading: false,
    checked: false,  // true once getMe resolves
    error:   null,
  },
  reducers: {
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    // register
    builder
      .addCase(register.pending,  (s) => { s.loading = true;  s.error = null; })
      .addCase(register.fulfilled,(s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(register.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
    // login
    builder
      .addCase(login.pending,  (s) => { s.loading = true;  s.error = null; })
      .addCase(login.fulfilled,(s, a) => { s.loading = false; s.user = a.payload; })
      .addCase(login.rejected, (s, a) => { s.loading = false; s.error = a.payload; });
    // logout
    builder.addCase(logout.fulfilled, (s) => { s.user = null; });
    // getMe
    builder
      .addCase(getMe.fulfilled, (s, a) => { s.user = a.payload; s.checked = true; })
      .addCase(getMe.rejected,  (s)    => { s.user = null;      s.checked = true; });
  },
});

export const { clearError } = authSlice.actions;
export default authSlice.reducer;