import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export function CrisisSupport() {
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [alertType, setAlertType] = useState<"self_harm" | "suicide" | "emergency">("emergency");
  const [description, setDescription] = useState("");
  const [severity, setSeverity] = useState<"low" | "medium" | "high" | "critical">("medium");

  const crisisResources = useQuery(api.crisis.getCrisisResources);
  const createAlert = useMutation(api.crisis.createCrisisAlert);

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await createAlert({
        alertType,
        description: description || undefined,
        severity,
      });
      
      toast.success("Crisis alert created. Help is on the way.");
      setShowCrisisModal(false);
      setDescription("");
    } catch (error) {
      toast.error("Failed to create alert");
      console.error(error);
    }
  };

  return (
    <>
      {/* Crisis Button - Always Visible */}
      <motion.div 
        className="fixed bottom-6 right-6 z-50"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, delay: 0.5 }}
      >
        <motion.button
          onClick={() => setShowCrisisModal(true)}
          className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-6 py-3 rounded-full shadow-3d font-semibold transition-all flex items-center space-x-2"
          whileHover={{ scale: 1.1, boxShadow: "0 20px 40px rgba(220, 38, 38, 0.5)" }}
          whileTap={{ scale: 0.95 }}
          animate={{
            boxShadow: [
              "0 10px 30px rgba(220, 38, 38, 0.3)",
              "0 10px 40px rgba(220, 38, 38, 0.5)",
              "0 10px 30px rgba(220, 38, 38, 0.3)",
            ],
          }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <motion.span
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 1 }}
          >
            🆘
          </motion.span>
          <span>Crisis Help</span>
        </motion.button>
      </motion.div>

      {/* Crisis Modal */}
      <AnimatePresence>
        {showCrisisModal && (
          <motion.div 
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div 
              className="card-3d glass max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.5, opacity: 0, y: 50 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.5, opacity: 0, y: 50 }}
              transition={{ type: "spring", stiffness: 200 }}
            >
              <div className="p-6">
              <motion.div 
                className="flex items-center justify-between mb-6"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <h2 className="text-3xl font-bold gradient-text">Crisis Support</h2>
                <motion.button
                  onClick={() => setShowCrisisModal(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-800 text-xl transition-colors"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  ✕
                </motion.button>
              </motion.div>

              {/* Immediate Resources */}
              <motion.div 
                className="mb-8 p-6 bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-200 rounded-2xl shadow-lg"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-xl font-bold text-red-800 mb-4 flex items-center space-x-2">
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 1, repeat: Infinity }}
                  >
                    🚨
                  </motion.span>
                  <span>Immediate Help Available</span>
                </h3>
                
                {crisisResources && (
                  <div className="space-y-4">
                    {/* Hotlines */}
                    <div>
                      <h4 className="font-medium text-red-700 mb-2">Crisis Hotlines</h4>
                      <div className="space-y-2">
                        {crisisResources.hotlines.map((hotline, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                            <div>
                              <p className="font-medium">{hotline.name}</p>
                              <p className="text-sm text-gray-600">{hotline.description}</p>
                            </div>
                            <a
                              href={`tel:${hotline.number}`}
                              className="bg-red-600 text-white px-4 py-2 rounded font-medium hover:bg-red-700 transition-colors"
                            >
                              {hotline.number}
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Emergency */}
                    <div>
                      <h4 className="font-medium text-red-700 mb-2">Emergency Services</h4>
                      <div className="p-2 bg-white rounded border">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">Emergency Services</p>
                            <p className="text-sm text-gray-600">Immediate emergency response</p>
                          </div>
                          <a
                            href="tel:911"
                            className="bg-red-600 text-white px-4 py-2 rounded font-medium hover:bg-red-700 transition-colors"
                          >
                            911
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Alert Form */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Create Crisis Alert</h3>
                <p className="text-gray-600 mb-4">
                  This will notify our crisis team and any assigned therapist.
                </p>

                <form onSubmit={handleCreateAlert} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Type of Crisis
                    </label>
                    <select
                      value={alertType}
                      onChange={(e) => setAlertType(e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="emergency">General Emergency</option>
                      <option value="self_harm">Self-Harm Risk</option>
                      <option value="suicide">Suicidal Thoughts</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Severity Level
                    </label>
                    <select
                      value={severity}
                      onChange={(e) => setSeverity(e.target.value as any)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    >
                      <option value="low">Low - Need support</option>
                      <option value="medium">Medium - Concerning thoughts</option>
                      <option value="high">High - Immediate risk</option>
                      <option value="critical">Critical - Emergency</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Description (Optional)
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe what you're experiencing..."
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 transition-colors"
                  >
                    Send Crisis Alert
                  </button>
                </form>
              </div>

              {/* Safety Planning */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-lg font-semibold text-blue-800 mb-3">
                  Safety Reminders
                </h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• You are not alone - help is available</li>
                  <li>• Crisis feelings are temporary</li>
                  <li>• Reach out to trusted friends or family</li>
                  <li>• Remove access to means of self-harm</li>
                  <li>• Stay in a safe environment with others</li>
                </ul>
              </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
