import { Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { getMe } from "./features/auth/authSlice.js";

import MainLayout     from "./components/layout/MainLayout.jsx";
import ProtectedRoute from "./components/common/ProtectedRoute.jsx";

import HomePage     from "./pages/HomePage.jsx";
import LoginPage    from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ProductsPage from "./pages/ProductsPage.jsx";
import ProductPage  from "./pages/ProductPage.jsx";
import CartPage     from "./pages/CartPage.jsx";
import CheckoutPage        from "./pages/CheckoutPage.jsx";
import OrdersPage          from "./pages/OrdersPage.jsx";
import OrderPage           from "./pages/OrderPage.jsx";
import ProfilePage         from "./pages/ProfilePage.jsx";
import SellerDashboardPage from "./pages/SellerDashboardPage.jsx";
import AdminPage           from "./pages/AdminPage.jsx";
import ChatPage            from "./pages/ChatPage.jsx";
import NotFoundPage        from "./pages/NotFoundPage.jsx";

export default function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getMe());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Public */}
        <Route path="/"               element={<HomePage />} />
        <Route path="/products"       element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductPage />} />
        <Route path="/login"          element={<LoginPage />} />
        <Route path="/register"       element={<RegisterPage />} />

        {/* Protected */}
        <Route element={<ProtectedRoute />}>
          <Route path="/cart"         element={<CartPage />} />
          <Route path="/checkout"     element={<CheckoutPage />} />
          <Route path="/orders"       element={<OrdersPage />} />
          <Route path="/orders/:id"   element={<OrderPage />} />
          <Route path="/profile"      element={<ProfilePage />} />
          <Route path="/seller"       element={<SellerDashboardPage />} />
          <Route path="/admin"        element={<AdminPage />} />
          <Route path="/chat"         element={<ChatPage />} />
          <Route path="/chat/:userId" element={<ChatPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}