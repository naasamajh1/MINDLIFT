import { useState } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowLeft, Sparkles, Heart, Shield } from "lucide-react";

export function SignupPage() {
  const { signIn } = useAuthActions();
  const [submitting, setSubmitting] = useState(false);
  const [userType, setUserType] = useState<"user" | "therapist">("user");
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const navigate = useNavigate();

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
        <div className="absolute inset-0 bg-gradient-to-br from-teal-900 via-indigo-900 to-purple-900" />

        {/* Animated floating orbs */}
        <motion.div
          className="absolute w-72 h-72 bg-teal-500/15 rounded-full blur-3xl"
          animate={{ y: [-20, 20, -20], x: [-10, 10, -10] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "10%", left: "10%" }}
        />
        <motion.div
          className="absolute w-64 h-64 bg-purple-500/15 rounded-full blur-3xl"
          animate={{ y: [20, -20, 20], x: [10, -10, 10] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          style={{ bottom: "15%", right: "10%" }}
        />
        <motion.div
          className="absolute w-48 h-48 bg-indigo-400/10 rounded-full blur-3xl"
          animate={{ y: [15, -15, 15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
        />

        {/* Hero Image */}
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <motion.img
            src="/images/signup-hero.png"
            alt="Join our wellness community"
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
              <Sparkles size={18} className="text-teal-300" />
              <span className="text-teal-300 text-sm font-medium tracking-wider uppercase">Join MindLift</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2 leading-tight">
              Start your path to<br />mental wellness today
            </h2>
            <p className="text-indigo-200/80 text-sm max-w-md leading-relaxed">
              Join thousands who've transformed their mental health with professional support, community, and AI-powered tools.
            </p>
          </motion.div>

          {/* Feature highlights */}
          <motion.div
            className="flex items-center gap-6 mt-6"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.5 }}
          >
            {[
              { icon: Shield, label: "100% Confidential" },
              { icon: Heart, label: "Evidence-based Care" },
              { icon: Sparkles, label: "AI-powered Support" },
            ].map((feature) => (
              <div key={feature.label} className="flex items-center gap-2">
                <feature.icon size={14} className="text-teal-400" />
                <p className="text-indigo-200/80 text-xs">{feature.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* ── Right Panel — Signup Form ── */}
      <div className="flex-1 flex items-center justify-center bg-gray-50 px-6 py-8 lg:px-16 relative overflow-y-auto">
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
              className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-6 group"
            >
              <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
              Back to home
            </Link>
          </motion.div>

          {/* Logo */}
          <motion.div
            className="flex items-center gap-3 mb-8"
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
            className="mb-6"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Create your account</h2>
            <p className="text-gray-500 text-sm">Join MindLift and start your wellness journey</p>
          </motion.div>

          {/* User Type Selection */}
          <motion.div
            className="mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
          >
            <label className="block text-sm font-semibold text-gray-700 mb-3">I want to:</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                {
                  type: "user" as const,
                  icon: "🤗",
                  title: "Seek Support",
                  desc: "Find help & resources",
                  activeGradient: "from-indigo-500 to-purple-500",
                },
                {
                  type: "therapist" as const,
                  icon: "🩺",
                  title: "Provide Care",
                  desc: "Licensed therapist",
                  activeGradient: "from-emerald-500 to-teal-500",
                },
              ].map((option) => (
                <motion.button
                  key={option.type}
                  type="button"
                  onClick={() => setUserType(option.type)}
                  className={`relative p-4 rounded-2xl text-left transition-all border-2 overflow-hidden ${
                    userType === option.type
                      ? `border-transparent bg-gradient-to-br ${option.activeGradient} text-white shadow-lg`
                      : "border-gray-200 bg-white hover:border-gray-300"
                  }`}
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <AnimatePresence>
                    {userType === option.type && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-br from-white/15 to-transparent"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      />
                    )}
                  </AnimatePresence>
                  <div className="relative z-10">
                    <motion.div
                      className="text-3xl mb-1.5"
                      animate={{ rotate: userType === option.type ? [0, -10, 10, 0] : 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      {option.icon}
                    </motion.div>
                    <h3 className={`font-bold text-sm mb-0.5 ${userType === option.type ? "text-white" : "text-gray-900"}`}>
                      {option.title}
                    </h3>
                    <p className={`text-xs ${userType === option.type ? "text-white/80" : "text-gray-500"}`}>
                      {option.desc}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Form */}
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitting(true);
              const formData = new FormData(e.target as HTMLFormElement);
              formData.set("flow", "signUp");
              void signIn("password", formData)
                .then(() => navigate("/"))
                .catch((error) => {
                  if (error.message?.includes("already exists")) {
                    toast.error("An account with this email already exists. Please sign in.");
                  } else {
                    toast.error("Could not create account. Please try again.");
                  }
                  setSubmitting(false);
                });
            }}
          >
            {/* Email Field */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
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
              transition={{ delay: 0.55 }}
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
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                  onFocus={() => setFocusedField("password")}
                  onBlur={() => setFocusedField(null)}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1.5 ml-1">At least 8 characters</p>
            </motion.div>

            {/* Therapist notice */}
            <AnimatePresence>
              {userType === "therapist" && (
                <motion.div
                  className="p-4 bg-amber-50 border border-amber-200 rounded-2xl"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-start gap-2.5">
                    <span className="text-lg flex-shrink-0">⚠️</span>
                    <p className="text-xs text-amber-800 leading-relaxed">
                      <strong>Note:</strong> You'll need to provide your license information for verification after signup. Unverified therapist accounts will have limited access.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit Button */}
            <motion.button
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 px-4 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl relative overflow-hidden text-sm"
              type="submit"
              disabled={submitting}
              whileHover={{ scale: 1.01, boxShadow: "0 12px 28px rgba(79, 70, 229, 0.35)" }}
              whileTap={{ scale: 0.99 }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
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
                    Creating account...
                  </motion.span>
                ) : (
                  "Create Account"
                )}
              </span>
            </motion.button>
          </form>

          {/* Divider */}
          <motion.div
            className="flex items-center gap-4 my-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
          >
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-xs text-gray-400 font-medium">Already a member?</span>
            <div className="flex-1 h-px bg-gray-200" />
          </motion.div>

          {/* Sign In Link */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Link
              to="/login"
              className="w-full flex items-center justify-center py-3.5 px-4 rounded-xl font-semibold text-sm border-2 border-gray-200 text-gray-700 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all duration-200"
            >
              Sign in instead
            </Link>
          </motion.div>

          {/* Footer */}
          <motion.p
            className="text-center text-xs text-gray-400 mt-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.75 }}
          >
            By creating an account, you agree to our{" "}
            <span className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Terms of Service</span>{" "}
            and{" "}
            <span className="text-gray-500 hover:text-indigo-600 cursor-pointer transition-colors">Privacy Policy</span>
          </motion.p>
        </motion.div>
      </div>
    </div>
  );
}
