import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import Spinner from "./Spinner.jsx";

export default function ProtectedRoute() {
  const { user, checked } = useSelector((s) => s.auth);
  if (!checked) return <Spinner full />;
  return user ? <Outlet /> : <Navigate to="/login" replace />;
}