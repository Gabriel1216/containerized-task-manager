import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { register } from "../services/api";
import { useAuth } from "../App";

export default function Register() {
  const { setUser } = useAuth();
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await register(form);
      localStorage.setItem("token", data.token);
      setUser(data.user);
      nav("/");
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Get started with Task Manager</p>
        <form onSubmit={handleSubmit} className="auth-form">
          <input type="text"     placeholder="Full name"      required autoFocus value={form.name}     onChange={set("name")} />
          <input type="email"    placeholder="Email"          required            value={form.email}    onChange={set("email")} />
          <input type="password" placeholder="Password (6+)"  required            value={form.password} onChange={set("password")} minLength={6} />
          <button type="submit" className="btn-primary btn-full" disabled={busy}>
            {busy ? "Creating…" : "Create account"}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
