import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { MoodTracker } from "./MoodTracker";
import { AIChat } from "./AIChat";
import { TherapistBooking } from "./TherapistBooking";
import { ChatRooms } from "./ChatRooms";
import { MySessions } from "./MySessions";
import { UserSettings } from "./UserSettings";
import { CrisisSupport } from "./CrisisSupport";
import { SignOutButton } from "../SignOutButton";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home, Smile, MessageCircle, Stethoscope, Calendar,
  Users, Settings, Bell, Flame, ChevronRight
} from "lucide-react";

const TABS = [
  { id: "overview", label: "Home", Icon: Home },
  { id: "mood", label: "Mood Tracker", Icon: Smile },
  { id: "ai-chat", label: "AI Chat", Icon: MessageCircle },
  { id: "therapists", label: "Find Therapist", Icon: Stethoscope },
  { id: "sessions", label: "My Sessions", Icon: Calendar },
  { id: "community", label: "Community", Icon: Users },
  { id: "settings", label: "Settings", Icon: Settings },
];

export function UserDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const user = useQuery(api.users.getCurrentUser);
  const moodStats = useQuery(api.mood.getMoodStats, { days: 7 });
  const sessions = useQuery(api.sessions.getUserSessions);

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <motion.div className="rounded-full h-12 w-12 border-4 border-t-indigo-600 border-r-blue-600 border-b-cyan-500 border-l-transparent"
          animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
      </div>
    );
  }

  const name = user.profile?.anonymousUsername || user.name || "friend";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : "Good Evening";
  const greetEmoji = hour < 12 ? "🌞" : hour < 17 ? "☀️" : "🌙";

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* ── Sidebar ── */}
      <aside className="w-[240px] bg-white border-r border-gray-100 min-h-screen flex flex-col fixed left-0 top-0 z-40 shadow-sm">
        {/* Logo */}
        <div className="px-5 py-5 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md">
              <span className="text-white font-bold text-base">M</span>
            </div>
            <span className="text-xl font-bold text-gray-900">MindLift</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-0.5">
          {TABS.map(({ id, label, Icon }) => (
            <motion.button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                activeTab === id
                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon size={18} className={activeTab === id ? "text-indigo-600" : "text-gray-400"} />
              {label}
            </motion.button>
          ))}
        </nav>

        {/* User bottom */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{name}</p>
              <p className="text-xs text-gray-400 truncate">{user.email || ""}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 ml-[240px]">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-xl border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {greeting}, {name} {greetEmoji}
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · Here's your wellness summary
            </p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 text-gray-500 hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Bell size={17} />
            </motion.button>
            <motion.button
              onClick={() => setActiveTab("mood")}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-xl shadow-md"
              whileHover={{ scale: 1.03, boxShadow: "0 6px 18px rgba(79,70,229,0.35)" }}
              whileTap={{ scale: 0.97 }}
            >Log Today's Mood</motion.button>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <SignOutButton />
            </motion.div>
          </div>
        </div>

        {/* Crisis Support button */}
        <CrisisSupport />

        {/* Tab Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}>
              {activeTab === "overview" && (
                <OverviewTab user={user} moodStats={moodStats} sessions={sessions} onNavigate={setActiveTab} />
              )}
              {activeTab === "mood" && <MoodTracker />}
              {activeTab === "ai-chat" && <AIChat />}
              {activeTab === "therapists" && <TherapistBooking />}
              {activeTab === "sessions" && <MySessions onNavigate={setActiveTab} />}
              {activeTab === "community" && <ChatRooms />}
              {activeTab === "settings" && <UserSettings />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ── Overview Tab ── */
function OverviewTab({ user, moodStats, sessions, onNavigate }: any) {
  const upcomingSessions = sessions?.filter((s: any) => s.status === "scheduled") || [];
  const name = user.profile?.anonymousUsername || user.name || "friend";

  const STAT_CARDS = [
    {
      label: "MOOD STREAK",
      value: moodStats?.streak || 0,
      suffix: moodStats?.streak > 0 ? <Flame size={22} className="text-orange-500" /> : null,
      sub: "Days logged in a row",
      bar: "bg-indigo-500",
    },
    {
      label: "TOTAL SESSIONS",
      value: sessions?.length || 0,
      sub: "With your therapist",
      bar: "bg-emerald-500",
    },
    {
      label: "NEXT SESSION",
      value: upcomingSessions[0]
        ? new Date(upcomingSessions[0].datetime).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : "—",
      sub: upcomingSessions[0] ? "Dr. Anjali · 4:00 PM" : "Not scheduled",
      bar: "bg-amber-500",
    },
  ];

  const WEEK_MOODS = [
    { day: "Mon", emoji: "😊" },
    { day: "Tue", emoji: "😌" },
    { day: "Wed", emoji: "😤" },
    { day: "Thu", emoji: "😊" },
    { day: "Fri", emoji: "😊" },
    { day: "Sat", emoji: "😊" },
    { day: "Sun", emoji: "—" },
  ];

  const QUICK_ACTIONS = [
    { label: "Chat with AI Support", icon: MessageCircle, iconBg: "bg-indigo-100 text-indigo-600", tab: "ai-chat" },
    { label: "Book a Session", icon: Calendar, iconBg: "bg-red-100 text-red-500", tab: "therapists" },
    { label: "Join Community", icon: Users, iconBg: "bg-blue-100 text-blue-600", tab: "community" },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STAT_CARDS.map((s, i) => (
          <motion.div key={s.label}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
            initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}>
            <div className={`h-1 w-full ${s.bar} rounded-full mb-4`} />
            <p className="text-xs font-semibold text-gray-400 tracking-widest mb-1.5">{s.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold text-gray-900">{s.value}</span>
              {s.suffix}
            </div>
            <p className="text-xs text-gray-400 mt-1.5">{s.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Mid row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* This Week's Mood */}
        <motion.div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.28 }}>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-gray-900">This Week's Mood</h3>
            <button onClick={() => onNavigate("mood")} className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition-colors">
              View history →
            </button>
          </div>
          <div className="flex items-center justify-around">
            {WEEK_MOODS.map(({ day, emoji }) => (
              <div key={day} className="flex flex-col items-center gap-2">
                <motion.span className="text-2xl" whileHover={{ scale: 1.3 }}>{emoji}</motion.span>
                <span className="text-xs text-gray-400 font-medium">{day}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="text-base font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2.5">
            {QUICK_ACTIONS.map(({ label, icon: Icon, iconBg, tab }) => (
              <motion.button key={label} onClick={() => onNavigate(tab)}
                className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-indigo-50 rounded-xl text-left transition-colors border border-gray-100 hover:border-indigo-100 group"
                whileHover={{ x: 3 }} whileTap={{ scale: 0.98 }}>
                <div className={`w-9 h-9 ${iconBg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon size={17} />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-700 transition-colors">{label}</span>
                <ChevronRight size={14} className="ml-auto text-gray-300 group-hover:text-indigo-400 transition-colors" />
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Upcoming Sessions */}
      <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
        initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.42 }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Upcoming Sessions</h3>
          <button onClick={() => onNavigate("sessions")} className="text-sm text-indigo-600 font-medium hover:text-indigo-700">View all →</button>
        </div>
        {upcomingSessions.length > 0 ? (
          <div className="space-y-3">
            {upcomingSessions.slice(0, 3).map((s: any) => {
              const dt = new Date(s.datetime);
              return (
                <div key={s._id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="text-center min-w-[48px]">
                    <p className="text-xs font-semibold text-indigo-600">{dt.toLocaleDateString("en-US", { month: "short" })}</p>
                    <p className="text-xl font-bold text-gray-900">{dt.getDate()}</p>
                  </div>
                  <div className="w-px h-10 bg-gray-200" />
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900 text-sm">Dr. Anjali Sharma</p>
                    <p className="text-xs text-gray-500">Anxiety & Stress · 50 min · 4:00 PM</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-full">Confirmed</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-400 text-sm py-4">No upcoming sessions. Book one with a therapist!</p>
        )}
      </motion.div>
    </div>
  );
}
