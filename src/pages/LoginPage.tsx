import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowLeft, Sparkles } from "lucide-react";

export function LoginPage() {
  const { signIn } = useAuthActions();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex">
      {/* ── Left Panel — Hero Image ── */}
      <motion.div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
        initial={{ opacity: 0, x: -40 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800" />

        {/* Animated floating orbs */}
        <motion.div
          className="absolute w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl"
          animate={{ y: [-20, 20, -20], x: [-10, 10, -10] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "10%", left: "10%" }}
        />
        <motion.div
          className="absolute w-64 h-64 bg-purple-500/20 rounded-full blur-3xl"
          animate={{ y: [20, -20, 20], x: [10, -10, 10] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          style={{ bottom: "15%", right: "10%" }}
        />
        <motion.div
          className="absolute w-48 h-48 bg-blue-400/15 rounded-full blur-3xl"
          animate={{ y: [15, -15, 15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
        />

        {/* Hero Image */}
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <motion.img
            src="/images/login-hero.png"
            alt="Mental wellness illustration"
            className="w-full max-w-lg object-contain drop-shadow-2xl"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6, ease: "easeOut" }}
          />
        </div>

        {/* Bottom overlay text */}
        <div className="absolute bottom-0 left-0 right-0 p-10">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.6 }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={18} className="text-indigo-300" />
              <span className="text-indigo-300 text-sm font-medium tracking-wider uppercase">MindLift Platform</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2 leading-tight">
              Your journey to better<br />mental health starts here
            </h2>
            <p className="text-indigo-200/80 text-sm max-w-md leading-relaxed">
              Connect with licensed therapists, track your mood, and access AI-powered support — all in one safe, confidential platform.
            </p>
          </motion.div>

          {/* Trust indicators */}
          <motion.div
            className="flex items-center gap-6 mt-6"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            {[
              { value: "10K+", label: "Users" },
              { value: "500+", label: "Therapists" },
              { value: "4.9★", label: "Rating" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-white font-bold text-lg">{stat.value}</p>
                <p className="text-indigo-300/70 text-xs">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* ── Right Panel — Login Form ── */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 px-6 py-10 lg:px-16 relative">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 opacity-30" style={{
          backgroundImage: "radial-gradient(circle at 1px 1px, rgba(99,102,241,0.08) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }} />

        <motion.div
          className="w-full max-w-md relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Back to home */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-8 group"
            >
              <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
              Back to home
            </Link>
          </motion.div>

          {/* Logo */}
          <motion.div
            className="flex items-center gap-3 mb-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
          >
            <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">M</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">MindLift</span>
          </motion.div>

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-8"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back</h2>
            <p className="text-gray-500 text-sm">Sign in to continue your wellness journey</p>
          </motion.div>

          {/* Form */}
          <form
            className="space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitting(true);
              const formData = new FormData(e.target as HTMLFormElement);
              formData.set("flow", "signIn");
              void signIn("password", formData)
                .then(() => navigate("/"))
                .catch(() => {
                  toast.error("Invalid email or password. Please try again.");
                  setSubmitting(false);
                });
            }}
          >
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 }}
            >
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Email address
              </label>
              <div className={`relative flex items-center rounded-xl border-2 transition-all duration-200 bg-white ${
                focusedField === "email"
                  ? "border-indigo-500 shadow-[0_0_0_3px_rgba(99,102,241,0.1)]"
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <div className="pl-4 pr-2">
                  <Mail size={18} className={`transition-colors ${focusedField === "email" ? "text-indigo-500" : "text-gray-400"}`} />
                </div>
                <input
                  className="flex-1 px-2 py-3.5 bg-transparent outline-none text-gray-900 placeholder-gray-400 text-sm"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  required
                  onFocus={() => setFocusedField("email")}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </motion.div>

            {/* Password Field */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Password
              </label>
              <div className={`relative flex items-center rounded-xl border-2 transition-all duration-200 bg-white ${
                focusedField === "password"
                  ? "border-indigo-500 shadow-[0_0_0_3px_rgba(99,102,241,0.1)]"
                  : "border-gray-200 hover:border-gray-300"
              }`}>
                <div className="pl-4 pr-2">
                  <Lock size={18} className={`transition-colors ${focusedField === "password" ? "text-indigo-500" : "text-gray-400"}`} />
                </div>
                <input
                  className="flex-1 px-2 py-3.5 bg-transparent outline-none text-gray-900 placeholder-gray-400 text-sm"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  required
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
            </motion.div>

            {/* Submit Button */}
            <motion.button
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 px-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl relative overflow-hidden text-sm"
              type="submit"
              disabled={submitting}
              whileHover={{ scale: 1.01, boxShadow: "0 12px 28px rgba(79, 70, 229, 0.35)" }}
              whileTap={{ scale: 0.99 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                initial={{ x: "-100%" }}
                animate={{ x: submitting ? ["100%", "-100%"] : "100%" }}
                transition={{ duration: 1.5, repeat: submitting ? Infinity : 0, ease: "linear" }}
              />
              <span className="relative z-10">
                {submitting ? (
                  <motion.span animate={{ opacity: [1, 0.5, 1] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    Signing in...
                  </motion.span>
                ) : (
                  "Sign In"
                )}
              </span>
            </motion.button>
          </form>

          {/* Divider */}
          <motion.div
            className="flex items-center gap-4 my-7"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">New here?</span>
            <div className="flex-1 h-px bg-gray-200" />
          </motion.div>

          {/* Sign Up Link */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <Link
              to="/signup"
              className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl font-semibold text-sm border-2 border-gray-200 text-gray-700 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all duration-200"
            >
              Create an account
            </Link>
          </motion.div>

          {/* Footer */}
          <motion.p
            className="text-center text-xs text-gray-400 mt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            By signing in, you agree to our{" "}
            <span className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Terms of Service</span>{" "}
            and{" "}
            <span className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Privacy Policy</span>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
