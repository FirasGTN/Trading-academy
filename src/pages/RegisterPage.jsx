import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const RegisterPage = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [pending, setPending] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const updateField = (key) => (event) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    try {
      await register(form);
      toast.success("Registration complete");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message || "Could not create account.");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="flex min-h-[80vh] items-center justify-center px-4 py-10">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8"
      >
        <h1 className="font-display text-3xl font-semibold">Create Account</h1>
        <p className="mt-2 text-sm text-brand-muted">Join professional traders and start learning today.</p>

        <label className="mt-6 block text-sm text-brand-muted">
          Full Name
          <input
            type="text"
            value={form.name}
            onChange={updateField("name")}
            required
            className="mt-2 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-brand-text outline-none focus:border-brand-softEmerald"
          />
        </label>

        <label className="mt-4 block text-sm text-brand-muted">
          Email
          <input
            type="email"
            value={form.email}
            onChange={updateField("email")}
            required
            className="mt-2 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-brand-text outline-none focus:border-brand-softEmerald"
          />
        </label>

        <label className="mt-4 block text-sm text-brand-muted">
          Password
          <input
            type="password"
            minLength={6}
            value={form.password}
            onChange={updateField("password")}
            required
            className="mt-2 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-brand-text outline-none focus:border-brand-softEmerald"
          />
        </label>

        <button type="submit" disabled={pending} className="btn-primary mt-6 w-full">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Account"}
        </button>

        <p className="mt-5 text-sm text-brand-muted">
          Already have an account?{" "}
          <Link to="/login" className="text-brand-softEmerald">
            Login
          </Link>
        </p>
      </motion.form>
    </section>
  );
};

export default RegisterPage;
