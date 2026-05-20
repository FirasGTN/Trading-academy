import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const redirectTo = location.state?.from?.pathname || location.state?.from || "/dashboard";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    try {
      await login({ email, password });
      toast.success("Login success");
      navigate(redirectTo, { replace: true });
    } catch (error) {
      toast.error(error.message || "Invalid login credentials.");
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="flex min-h-svh items-center justify-center px-4 py-10">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card w-full max-w-md p-8"
      >
        <h1 className="font-display text-3xl font-semibold">Welcome Back</h1>
        <p className="mt-2 text-sm text-brand-muted">Access your trading dashboard and continue your courses.</p>

        <label className="mt-6 block text-sm text-brand-muted">
          Email
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className="mt-2 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-brand-text outline-none focus:border-brand-softEmerald"
          />
        </label>

        <label className="mt-4 block text-sm text-brand-muted">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            className="mt-2 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-brand-text outline-none focus:border-brand-softEmerald"
          />
        </label>

        <button type="submit" disabled={pending} className="btn-primary mt-6 w-full">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Login"}
        </button>

        <div className="mt-5 flex items-center justify-between text-sm text-brand-muted">
          <Link to="/forgot-password" className="hover:text-brand-softEmerald">
            Forgot password?
          </Link>
          <Link to="/register" className="hover:text-brand-softEmerald">
            Create account
          </Link>
        </div>
      </motion.form>
    </section>
  );
};

export default LoginPage;
