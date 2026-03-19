import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { motion } from "framer-motion";
import { Calendar, Clock, Star, CheckCircle, Plus } from "lucide-react";

export function MySessions({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const sessions = useQuery(api.sessions.getUserSessions);

  const upcoming = sessions?.filter((s: any) =>
    s.status === "scheduled" || s.status === "confirmed"
  ) || [];
  const past = sessions?.filter((s: any) => s.status === "completed") || [];

  const stats = [
    { value: sessions?.length || 0, label: "Total Sessions", color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-100" },
    { value: "50m", label: "Avg Duration", color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-100" },
    { value: "4.9", label: "Avg Rating", color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-100" },
    { value: "100%", label: "Attendance", color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-100" },
  ];

  return (
    <motion.div className="space-y-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">My Sessions</h2>
          <p className="text-gray-500 text-sm mt-0.5">Upcoming and past therapy sessions</p>
        </div>
        <motion.button
          onClick={() => onNavigate("therapists")}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md"
          whileHover={{ scale: 1.03, boxShadow: "0 8px 20px rgba(79,70,229,0.35)" }}
          whileTap={{ scale: 0.97 }}
        >
          <Plus size={16} /> Book Session
        </motion.button>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Upcoming */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-4">Upcoming Sessions</h3>
          {upcoming.length > 0 ? (
            <div className="space-y-3">
              {upcoming.map((s: any) => {
                const dt = new Date(s.datetime || s.requestedDatetime);
                return (
                  <motion.div key={s._id}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100"
                    initial={{ x: -16, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                    <div className="text-center min-w-[48px]">
                      <p className="text-xs font-semibold text-indigo-600">{dt.toLocaleDateString("en-US", { month: "short" })}</p>
                      <p className="text-xl font-bold text-gray-900">{dt.getDate()}</p>
                      <p className="text-xs text-gray-400">{dt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                    <div className="w-px h-10 bg-gray-200" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 text-sm">Therapy Session</p>
                      <p className="text-xs text-gray-500">Anxiety · 50 min · Video Session</p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-1">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        s.status === "scheduled" ? "bg-blue-100 text-blue-700" : "bg-green-100 text-green-700"
                      }`}>
                        {s.status === "scheduled" ? "Confirmed" : s.status}
                      </span>
                      <span className="text-xs text-gray-500">₹800</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="py-10 text-center text-gray-400 text-sm">
              No upcoming sessions. Book one with a therapist!
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-4">Session Stats</h3>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <motion.div key={s.label}
                className={`${s.bg} ${s.border} border rounded-2xl p-4 text-center`}
                whileHover={{ scale: 1.03 }}>
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Past Sessions */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Past Sessions</h3>
          <button className="text-sm text-indigo-600 font-medium hover:text-indigo-700">View all →</button>
        </div>
        {past.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["DATE", "THERAPIST", "TYPE", "DURATION", "STATUS"].map(h => (
                    <th key={h} className="text-left py-3 px-2 text-xs font-semibold text-gray-400 tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {past.slice(0, 5).map((s: any) => {
                  const dt = new Date(s.datetime);
                  return (
                    <tr key={s._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3.5 px-2 text-gray-700">{dt.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, " ")}</td>
                      <td className="py-3.5 px-2 text-gray-700">Dr. Anjali Sharma</td>
                      <td className="py-3.5 px-2 text-gray-500">Anxiety · Video</td>
                      <td className="py-3.5 px-2 text-gray-500">50 min</td>
                      <td className="py-3.5 px-2">
                        <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">Completed</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400 text-sm">No past sessions yet.</div>
        )}
      </div>
    </motion.div>
  );
}
