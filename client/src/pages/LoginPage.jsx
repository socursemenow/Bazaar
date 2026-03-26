import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { login, clearError } from "../features/auth/authSlice.js";
import toast from "react-hot-toast";

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: "", password: "" });

  useEffect(() => { if (user) navigate("/"); }, [user, navigate]);
  useEffect(() => { if (error) { toast.error(error); dispatch(clearError()); } }, [error, dispatch]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-[#ee4d2d] mb-1">Bazaar</h1>
        <p className="text-sm text-gray-500 mb-6">Login to your account</p>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-gray-600 block mb-1">Email</label>
            <input name="email" type="email" value={form.email} onChange={onChange}
              placeholder="you@email.com" required className="input" />
          </div>
          <div>
            <label className="text-sm text-gray-600 block mb-1">Password</label>
            <input name="password" type="password" value={form.password} onChange={onChange}
              placeholder="••••••••" required className="input" />
          </div>
          <button type="submit" disabled={loading}
            className="btn-primary w-full py-2.5 rounded text-sm font-medium disabled:opacity-60">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
        <p className="text-center text-sm text-gray-500 mt-5">
          No account?{" "}
          <Link to="/register" className="text-[#ee4d2d] font-medium hover:underline">Register</Link>
        </p>
      </div>
    </div>
  );
}