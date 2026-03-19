import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { SignOutButton } from "../SignOutButton";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CalendarDays, Users, AlertTriangle, Settings,
  Bell, Check, ChevronRight
} from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "schedule", label: "Schedule", Icon: CalendarDays },
  { id: "clients", label: "Clients", Icon: Users },
  { id: "crisis", label: "Crisis Alerts", Icon: AlertTriangle },
  { id: "profile", label: "Profile", Icon: Settings },
];

export function TherapistDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const user = useQuery(api.users.getCurrentUser);
  const dashboardData = useQuery(api.therapists.getTherapistDashboard);
  const clients = useQuery(api.therapists.getTherapistClients);
  const crisisAlerts = useQuery(api.crisis.getCrisisAlerts, { assignedToMe: true });
  const respondToBooking = useMutation(api.therapists.respondToBooking);
  const updateCrisisAlert = useMutation(api.crisis.updateCrisisAlert);

  const handleBookingResponse = async (bookingId: string, response: "accepted" | "declined") => {
    try {
      await respondToBooking({ bookingId: bookingId as any, response });
      toast.success(`Booking ${response}`);
    } catch { toast.error(`Failed to ${response} booking`); }
  };

  const handleCrisisUpdate = async (alertId: string, status: "active" | "resolved" | "escalated") => {
    try {
      await updateCrisisAlert({ alertId: alertId as any, status });
      toast.success("Crisis alert updated");
    } catch { toast.error("Failed to update"); }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <motion.div className="rounded-full h-12 w-12 border-4 border-t-indigo-600 border-r-blue-600 border-b-cyan-500 border-l-transparent"
          animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
      </div>
    );
  }

  const drName = `Dr. ${user.name || user.email?.split("@")[0]}`;
  const alertCount = crisisAlerts?.length || 0;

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
              {id === "crisis" && alertCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {alertCount}
                </span>
              )}
            </motion.button>
          ))}
        </nav>

        {/* User bottom */}
        <div className="px-4 py-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm">
              {(user.name || user.email || "T").charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{drName}</p>
              <p className="text-xs text-gray-400 truncate">Therapist</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 ml-[240px]">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-xl border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Therapist Dashboard</h1>
            <p className="text-xs text-gray-400 mt-0.5">Welcome back, {drName}</p>
          </div>
          <div className="flex items-center gap-3">
            <motion.button className="w-9 h-9 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 text-gray-500 hover:bg-gray-100 transition-colors"
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Bell size={17} />
            </motion.button>
            <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              <SignOutButton />
            </motion.div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}>
              {activeTab === "overview" && (
                <OverviewTab dashboardData={dashboardData} crisisAlerts={crisisAlerts} onBookingResponse={handleBookingResponse} onNavigate={setActiveTab} />
              )}
              {activeTab === "schedule" && <ScheduleTab dashboardData={dashboardData} />}
              {activeTab === "clients" && <ClientsTab clients={clients} />}
              {activeTab === "crisis" && <CrisisTab alerts={crisisAlerts} onUpdateAlert={handleCrisisUpdate} />}
              {activeTab === "profile" && <ProfileTab user={user} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ── Overview ── */
function OverviewTab({ dashboardData, crisisAlerts, onBookingResponse, onNavigate }: any) {
  const STAT_CARDS = [
    { label: "TODAY'S SESSIONS", value: dashboardData?.todaySessions?.length ?? 0, sub: "Sessions today", bar: "bg-indigo-500" },
    { label: "PENDING BOOKINGS", value: dashboardData?.pendingBookings?.length ?? 0, sub: "Awaiting response", bar: "bg-amber-500" },
    { label: "CRISIS ALERTS", value: crisisAlerts?.length ?? 0, sub: "Active alerts", bar: "bg-red-500" },
    { label: "UPCOMING", value: dashboardData?.upcomingSessions?.length ?? 0, sub: "Future sessions", bar: "bg-emerald-500" },
  ];

  const QUICK_ACTIONS = [
    { icon: CalendarDays, label: "View Schedule", iconBg: "bg-indigo-100 text-indigo-600", tab: "schedule" },
    { icon: Users, label: "Manage Clients", iconBg: "bg-emerald-100 text-emerald-600", tab: "clients" },
    { icon: Settings, label: "Update Profile", iconBg: "bg-purple-100 text-purple-600", tab: "profile" },
  ];

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map((s, i) => (
          <motion.div key={s.label}
            className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
            initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: i * 0.07 }}
            whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}>
            <div className={`h-1 w-full ${s.bar} rounded-full mb-4`} />
            <p className="text-xs font-semibold text-gray-400 tracking-widest mb-1.5">{s.label}</p>
            <span className="text-3xl font-bold text-gray-900">{s.value}</span>
            <p className="text-xs text-gray-400 mt-1.5">{s.sub}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Pending Bookings */}
        <motion.div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.28 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900">Pending Booking Requests</h3>
            <button onClick={() => onNavigate("schedule")} className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition-colors">
              View schedule →
            </button>
          </div>
          {dashboardData?.pendingBookings?.length > 0 ? (
            <div className="space-y-3">
              {dashboardData.pendingBookings.map((b: any) => (
                <div key={b._id} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">Session Request</p>
                      <p className="text-xs text-gray-500">
                        {new Date(b.requestedDatetime).toLocaleDateString()} · {b.duration} min · {b.sessionType}
                      </p>
                    </div>
                    <span className="text-indigo-600 font-semibold text-sm">₹{b.price}</span>
                  </div>
                  <div className="flex gap-2">
                    <motion.button onClick={() => onBookingResponse(b._id, "accepted")}
                      className="flex-1 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                      whileTap={{ scale: 0.97 }}>
                      Accept
                    </motion.button>
                    <motion.button onClick={() => onBookingResponse(b._id, "declined")}
                      className="flex-1 py-2 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 transition-colors"
                      whileTap={{ scale: 0.97 }}>
                      Decline
                    </motion.button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm py-8 text-center">No pending booking requests at the moment</p>
          )}
        </motion.div>

        {/* Quick Actions */}
        <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="text-base font-bold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-2.5">
            {QUICK_ACTIONS.map(({ icon: Icon, label, iconBg, tab }) => (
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
    </div>
  );
}

/* ── Schedule ── */
function ScheduleTab({ dashboardData }: any) {
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  const sections = [
    { title: "Today's Schedule", badge: `${dashboardData?.todaySessions?.length || 0} sessions`, sessions: dashboardData?.todaySessions || [], emptyMsg: "No sessions scheduled for today" },
    { title: "Upcoming Sessions", badge: `${dashboardData?.upcomingSessions?.length || 0} upcoming`, sessions: dashboardData?.upcomingSessions || [], emptyMsg: "No upcoming sessions — your calendar is clear" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Schedule</h2>
        <p className="text-xs text-gray-400 mt-0.5">{today}</p>
      </div>
      {sections.map(({ title, badge, sessions, emptyMsg }) => (
        <motion.div key={title} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div className="flex items-center gap-3 mb-4">
            <h3 className="text-base font-bold text-gray-900">{title}</h3>
            <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-600 text-xs font-semibold rounded-full">{badge}</span>
          </div>
          {sessions.length > 0 ? (
            <div className="space-y-3">
              {sessions.map((s: any) => (
                <div key={s._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Client Session</p>
                    <p className="text-xs text-gray-500">
                      {new Date(s.datetime).toLocaleDateString()} · {s.duration} min · {s.sessionType}
                    </p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    s.status === "scheduled" ? "bg-indigo-50 text-indigo-600" : "bg-emerald-50 text-emerald-600"
                  }`}>{s.status}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm py-8 text-center">{emptyMsg}</p>
          )}
        </motion.div>
      ))}
    </div>
  );
}

/* ── Clients ── */
function ClientsTab({ clients }: any) {
  const COLORS = ["bg-indigo-500", "bg-emerald-500", "bg-purple-500", "bg-amber-500", "bg-pink-500"];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Your Clients</h2>
        <p className="text-xs text-gray-400 mt-0.5">{clients?.length || 0} active clients</p>
      </div>

      <motion.div className="bg-white rounded-2xl border border-gray-100 shadow-sm"
        initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-sm font-bold text-gray-500 tracking-wider uppercase">Client List</h3>
        </div>
        {clients && clients.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {clients.map((c: any, i: number) => {
              const cname = c.profile?.anonymousUsername || "Client";
              const colorClass = COLORS[i % COLORS.length];
              const dt = c.latestSession ? new Date(c.latestSession.datetime) : null;
              return (
                <motion.div key={c._id}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
                  initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.06 }}>
                  <div className={`w-10 h-10 ${colorClass} rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0`}>
                    {cname.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm">{cname}</p>
                    <p className="text-xs text-gray-500">
                      {c.totalSessions} session{c.totalSessions !== 1 ? "s" : ""}
                      {dt ? ` · Last: ${dt.toLocaleDateString("en-GB")}` : ""}
                    </p>
                  </div>
                  {c.latestSession && (
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full flex items-center gap-1">
                      <Check size={11} /> Scheduled
                    </span>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-400 text-sm py-12 text-center">No clients yet</p>
        )}
      </motion.div>
    </div>
  );
}

/* ── Crisis ── */
function CrisisTab({ alerts, onUpdateAlert }: any) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Crisis Alerts</h2>
        <p className="text-xs text-gray-400 mt-0.5">Monitor urgent client needs</p>
      </div>

      {/* Protocol banner */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-800 text-sm">Crisis Alert Protocol</h3>
            <p className="text-red-600 text-xs mt-1 leading-relaxed">
              Crisis alerts require immediate attention. Contact emergency services if there is imminent danger to a client's safety.
            </p>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {alerts && alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((a: any) => (
            <motion.div key={a._id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm border-l-4 border-l-red-400"
              initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{a.alertType.replace("_", " ").toUpperCase()} Alert</h4>
                  <p className="text-xs text-gray-500">
                    Client: {a.userProfile?.anonymousUsername || "Anonymous"} · {new Date(a._creationTime).toLocaleString()}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  a.severity === "critical" ? "bg-red-50 text-red-700" : "bg-orange-50 text-orange-700"
                }`}>{a.severity}</span>
              </div>
              {a.description && (
                <div className="p-4 bg-gray-50 rounded-xl mb-4">
                  <p className="text-sm text-gray-700">{a.description}</p>
                </div>
              )}
              <div className="flex gap-2">
                <motion.button onClick={() => onUpdateAlert(a._id, "resolved")}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Mark Resolved
                </motion.button>
                <motion.button onClick={() => onUpdateAlert(a._id, "escalated")}
                  className="px-4 py-2 bg-orange-500 text-white text-xs font-semibold rounded-xl hover:bg-orange-600 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Escalate
                </motion.button>
                <a href="tel:911"
                  className="px-4 py-2 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 transition-colors inline-block">
                  Call 911
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
          <p className="text-gray-400 text-sm">✅ No active crisis alerts — all clients are safe</p>
        </div>
      )}
    </div>
  );
}

/* ── Profile ── */
function ProfileTab({ user }: any) {
  const name = `Dr. ${user.name || user.email?.split("@")[0]}`;
  const email = user.email || "";

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Therapist Profile</h2>
        <p className="text-xs text-gray-400 mt-0.5">Manage your account details</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left card */}
        <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex flex-col items-center text-center"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-xl">
            {(user.name || user.email || "T").charAt(0).toUpperCase()}
          </div>
          <h3 className="font-bold text-gray-900 text-lg">{name}</h3>
          <p className="text-sm text-gray-500 mt-0.5 mb-4">{email}</p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 text-xs font-semibold rounded-full border border-emerald-100">
            <Check size={12} /> Verified Therapist
          </span>
        </motion.div>

        {/* Right card */}
        <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <h3 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-5">Account Information</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1.5">EMAIL ADDRESS</label>
              <input type="email" value={email} readOnly
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-700 text-sm outline-none cursor-default" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 tracking-wider uppercase mb-1.5">VERIFICATION STATUS</label>
              <div className="px-4 py-3 bg-emerald-50 border border-emerald-100 rounded-xl">
                <span className="text-emerald-600 text-sm font-semibold flex items-center gap-2">
                  <Check size={15} /> Verified Therapist
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-400 pt-2 leading-relaxed">
              To update your professional profile, specialties, or availability, please contact support.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
