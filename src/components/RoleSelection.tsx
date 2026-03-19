import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { motion } from "framer-motion";

export function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState<"user" | "therapist" | null>(null);
  const [anonymousUsername, setAnonymousUsername] = useState("");
  const [privacyMode, setPrivacyMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const createProfile = useMutation(api.users.createUserProfile);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    setIsLoading(true);
    try {
      await createProfile({
        role: selectedRole,
        anonymousUsername: anonymousUsername || undefined,
        privacyMode,
      });
      toast.success("Profile created successfully!");
    } catch (error) {
      toast.error("Failed to create profile");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      className="max-w-2xl mx-auto px-4 py-12"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div 
        className="card-3d glass p-8"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
      >
          <motion.h2 
            className="text-4xl md:text-5xl font-bold text-center gradient-text mb-3"
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Welcome to MindLift
          </motion.h2>
        <motion.p 
          className="text-gray-700 text-center mb-8 text-lg"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          Choose how you'd like to use our platform
        </motion.p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <motion.div 
            className="space-y-4"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <label className="block text-sm font-medium text-gray-700">
              I want to:
            </label>
            
            <div className="grid gap-4">
              <motion.button
                type="button"
                onClick={() => setSelectedRole("user")}
                className={`p-6 border-2 rounded-2xl text-left transition-all duration-300 ${
                  selectedRole === "user"
                    ? "border-blue-500 bg-gradient-to-br from-blue-50 to-purple-50 shadow-glow"
                    : "border-gray-200 hover:border-blue-300 bg-white/50"
                }`}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                <div className="flex items-start space-x-4">
                  <motion.div 
                    className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <span className="text-white text-2xl">🤗</span>
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 mb-1">Seek Support</h3>
                    <p className="text-sm text-gray-600">
                      Access mental health resources, connect with therapists, and join peer support communities
                    </p>
                  </div>
                </div>
              </motion.button>

              <motion.button
                type="button"
                onClick={() => setSelectedRole("therapist")}
                className={`p-6 border-2 rounded-2xl text-left transition-all duration-300 ${
                  selectedRole === "therapist"
                    ? "border-green-500 bg-gradient-to-br from-green-50 to-emerald-50 shadow-glow"
                    : "border-gray-200 hover:border-green-300 bg-white/50"
                }`}
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
              >
                <div className="flex items-start space-x-4">
                  <motion.div 
                    className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center shadow-lg"
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.6 }}
                  >
                    <span className="text-white text-2xl">🩺</span>
                  </motion.div>
                  <div>
                    <h3 className="font-bold text-xl text-gray-900 mb-1">Provide Care</h3>
                    <p className="text-sm text-gray-600">
                      Join as a licensed therapist to help clients and manage your practice
                    </p>
                  </div>
                </div>
              </motion.button>
            </div>
          </motion.div>

          {/* Privacy Settings */}
          {selectedRole === "user" && (
            <motion.div 
              className="space-y-4 p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl border border-blue-200"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <h3 className="font-semibold text-lg text-gray-900">Privacy Settings</h3>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Anonymous Username (Optional)
                </label>
                <motion.input
                  type="text"
                  value={anonymousUsername}
                  onChange={(e) => setAnonymousUsername(e.target.value)}
                  placeholder="e.g., HopefulJourney, QuietStrength"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white/80 backdrop-blur-sm transition-all"
                  whileFocus={{ scale: 1.02 }}
                />
                <p className="text-xs text-gray-600 mt-2">
                  This will be shown instead of your email in group chats
                </p>
              </div>

              <motion.div 
                className="flex items-center p-3 bg-white/50 rounded-xl"
                whileHover={{ scale: 1.02 }}
              >
                <input
                  type="checkbox"
                  id="privacyMode"
                  checked={privacyMode}
                  onChange={(e) => setPrivacyMode(e.target.checked)}
                  className="h-5 w-5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
                />
                <label htmlFor="privacyMode" className="ml-3 text-sm text-gray-700 cursor-pointer">
                  Enable privacy mode (recommended)
                </label>
              </motion.div>
            </motion.div>
          )}

          {/* Therapist Notice */}
          {selectedRole === "therapist" && (
            <motion.div 
              className="p-6 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 rounded-2xl"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <div className="flex items-start space-x-3">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                >
                  <span className="text-3xl">⚠️</span>
                </motion.div>
                <div>
                  <h3 className="font-semibold text-lg text-yellow-800 mb-2">Verification Required</h3>
                  <p className="text-sm text-yellow-700">
                    As a therapist, you'll need to provide your license information for verification. 
                    Your account will be reviewed by our team before activation.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          <motion.button
            type="submit"
            disabled={!selectedRole || isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 px-4 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
            whileHover={{ scale: 1.02, boxShadow: "0 20px 40px rgba(79, 70, 229, 0.4)" }}
            whileTap={{ scale: 0.98 }}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            {isLoading ? (
              <motion.span
                animate={{ opacity: [1, 0.5, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                Creating Profile...
              </motion.span>
            ) : (
              "Continue"
            )}
          </motion.button>
        </form>
      </motion.div>
    </motion.div>
  );
}
