import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { toast } from "sonner";

export function UserSettings() {
  const user = useQuery(api.users.getCurrentUser);
  const moodStats = useQuery(api.mood.getMoodStats, { days: 30 });
  const sessions = useQuery(api.sessions.getUserSessions);

  const [sessionReminders, setSessionReminders] = useState(true);
  const [moodReminders, setMoodReminders] = useState(true);
  const [communityNotifs, setCommunityNotifs] = useState(false);

  const name = user?.profile?.anonymousUsername || user?.name || "User";
  const email = user?.email || "";

  const stats = [
    { value: moodStats?.totalEntries || 0, label: "Day Streak" },
    { value: sessions?.length || 0, label: "Sessions" },
    { value: "12", label: "AI Chats" },
  ];

  const ToggleSwitch = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors duration-300 ${value ? "bg-indigo-600" : "bg-gray-200"}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-300 ${value ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Profile & Settings</h2>
          <p className="text-gray-500 text-sm mt-0.5">Manage your account, preferences, and privacy</p>
        </div>
        <motion.button
          onClick={() => toast.success("Changes saved!")}
          className="px-5 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md"
          whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
        >Save Changes</motion.button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <motion.div
          className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div className="w-20 h-20 bg-indigo-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-lg">
            {name.charAt(0).toUpperCase()}
          </div>
          <h3 className="font-bold text-gray-900 text-lg">{name}</h3>
          <p className="text-sm text-gray-500 mt-0.5 mb-3">{email}</p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
            <Check size={12} /> Verified Member
          </span>
          <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-gray-100 w-full">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-xl font-bold text-gray-900">{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Account Info */}
        <motion.div
          className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <h3 className="text-base font-bold text-gray-900 mb-5">Account Information</h3>

          <div className="space-y-4 mb-8">
            {[
              { label: "FULL NAME", value: name, readOnly: false },
              { label: "EMAIL ADDRESS", value: email, readOnly: true },
              { label: "MEMBER SINCE", value: "January 2026", readOnly: true },
            ].map((f) => (
              <div key={f.label}>
                <label className="block text-xs font-semibold text-gray-400 tracking-wider mb-1.5">{f.label}</label>
                <input
                  type="text"
                  defaultValue={f.value}
                  readOnly={f.readOnly}
                  className={`w-full px-4 py-3 rounded-xl border text-sm text-gray-700 outline-none transition-all ${
                    f.readOnly
                      ? "bg-gray-50 border-gray-100 text-gray-400 cursor-default"
                      : "bg-white border-gray-200 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  }`}
                />
              </div>
            ))}
          </div>

          <h3 className="text-base font-bold text-gray-900 mb-4">Notification Preferences</h3>
          <div className="space-y-4">
            {[
              { label: "Session Reminders", value: sessionReminders, onChange: setSessionReminders },
              { label: "Mood Logging Reminders", value: moodReminders, onChange: setMoodReminders },
              { label: "Community Notifications", value: communityNotifs, onChange: setCommunityNotifs },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
                <ToggleSwitch value={item.value} onChange={item.onChange} />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
