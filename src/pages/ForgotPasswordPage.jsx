import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const { forgotPassword } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setPending(true);
    try {
      await forgotPassword(email);
      toast.success("Password reset email sent.");
      setEmail("");
    } catch (error) {
      toast.error(error.message || "Could not send reset link.");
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
        <h1 className="font-display text-3xl font-semibold">Reset Password</h1>
        <p className="mt-2 text-sm text-brand-muted">
          Enter your account email and we will send a password reset link.
        </p>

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

        <button type="submit" disabled={pending} className="btn-primary mt-6 w-full">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send Reset Link"}
        </button>

        <p className="mt-5 text-sm text-brand-muted">
          Return to{" "}
          <Link to="/login" className="text-brand-softEmerald">
            Login
          </Link>
        </p>
      </motion.form>
    </section>
  );
};

export default ForgotPasswordPage;
