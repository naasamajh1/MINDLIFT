import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { SignOutButton } from "../SignOutButton";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Flag, AlertTriangle, MessageSquare,
  Bell, Users, ChevronRight
} from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "reports", label: "Reports", Icon: Flag },
  { id: "crisis", label: "Crisis Alerts", Icon: AlertTriangle },
  { id: "chat", label: "Chat Moderation", Icon: MessageSquare },
];

export function ModeratorDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const user = useQuery(api.users.getCurrentUser);
  const reports = useQuery(api.admin.getReports, { status: "pending" });
  const crisisAlerts = useQuery(api.crisis.getCrisisAlerts, { status: "active" });
  const chatRooms = useQuery(api.chat.getChatRooms, {});

  const updateReportStatus = useMutation(api.admin.updateReportStatus);
  const updateCrisisAlert = useMutation(api.crisis.updateCrisisAlert);
  const suspendUser = useMutation(api.admin.suspendUser);

  const handleUpdateReport = async (reportId: string, status: "reviewed" | "resolved", action?: string) => {
    try {
      await updateReportStatus({ reportId: reportId as any, status, action });
      toast.success("Report updated successfully");
    } catch (error) {
      toast.error("Failed to update report");
      console.error(error);
    }
  };

  const handleCrisisUpdate = async (alertId: string, status: "active" | "resolved" | "escalated") => {
    try {
      await updateCrisisAlert({ alertId: alertId as any, status });
      toast.success("Crisis alert updated");
    } catch (error) {
      toast.error("Failed to update crisis alert");
      console.error(error);
    }
  };

  const handleSuspendUser = async (userId: string, reason: string) => {
    try {
      await suspendUser({ userId: userId as any, reason });
      toast.success("User suspended successfully");
    } catch (error) {
      toast.error("Failed to suspend user");
      console.error(error);
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50">
        <motion.div className="rounded-full h-12 w-12 border-4 border-t-indigo-600 border-r-blue-600 border-b-cyan-500 border-l-transparent"
          animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }} />
      </div>
    );
  }

  const name = user.name || user.email?.split("@")[0] || "Moderator";
  const reportCount = reports?.length || 0;
  const crisisCount = crisisAlerts?.length || 0;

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
              {id === "reports" && reportCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {reportCount}
                </span>
              )}
              {id === "crisis" && crisisCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {crisisCount}
                </span>
              )}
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
              <p className="text-xs text-gray-400 truncate">Moderator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 ml-[240px]">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-xl border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Moderator Dashboard</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · Community safety & moderation
            </p>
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

        {/* Tab Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}>
              {activeTab === "overview" && (
                <OverviewTab reports={reports} crisisAlerts={crisisAlerts} chatRooms={chatRooms} onNavigate={setActiveTab} />
              )}
              {activeTab === "reports" && (
                <ReportsTab reports={reports} onUpdateReport={handleUpdateReport} onSuspendUser={handleSuspendUser} />
              )}
              {activeTab === "crisis" && (
                <CrisisTab alerts={crisisAlerts} onUpdateAlert={handleCrisisUpdate} />
              )}
              {activeTab === "chat" && <ChatModerationTab chatRooms={chatRooms} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ── Overview Tab ── */
function OverviewTab({ reports, crisisAlerts, chatRooms, onNavigate }: any) {
  const STAT_CARDS = [
    { label: "PENDING REPORTS", value: reports?.length || 0, sub: "Need review", bar: "bg-red-500" },
    { label: "CRISIS ALERTS", value: crisisAlerts?.length || 0, sub: "Active alerts", bar: "bg-amber-500" },
    { label: "ACTIVE ROOMS", value: chatRooms?.filter((r: any) => r.isActive).length || 0, sub: "Community chats", bar: "bg-indigo-500" },
    { label: "MODERATED", value: chatRooms?.filter((r: any) => r.moderated).length || 0, sub: "Under moderation", bar: "bg-emerald-500" },
  ];

  const QUICK_ACTIONS = [
    { label: "Review Reports", icon: Flag, iconBg: "bg-red-100 text-red-500", tab: "reports" },
    { label: "Crisis Response", icon: AlertTriangle, iconBg: "bg-amber-100 text-amber-600", tab: "crisis" },
    { label: "Monitor Chats", icon: MessageSquare, iconBg: "bg-indigo-100 text-indigo-600", tab: "chat" },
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

      {/* Mid row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Recent Reports */}
        <motion.div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.28 }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900">Recent Reports</h3>
            <button onClick={() => onNavigate("reports")} className="text-sm text-indigo-600 font-medium hover:text-indigo-700 transition-colors">
              View all →
            </button>
          </div>
          {reports && reports.length > 0 ? (
            <div className="space-y-3">
              {reports.slice(0, 3).map((report: any) => (
                <div key={report._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                  <div>
                    <p className="font-medium text-gray-900 text-sm capitalize">{report.reportType.replace('_', ' ')}</p>
                    <p className="text-xs text-gray-500">{new Date(report._creationTime).toLocaleDateString()}</p>
                  </div>
                  <span className="px-2.5 py-1 bg-red-50 text-red-600 rounded-full text-xs font-semibold">Pending</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm py-8 text-center">No recent reports</p>
          )}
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

      {/* Crisis Alerts Preview */}
      <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
        initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.42 }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-gray-900">Crisis Alerts</h3>
          <button onClick={() => onNavigate("crisis")} className="text-sm text-indigo-600 font-medium hover:text-indigo-700">View all →</button>
        </div>
        {crisisAlerts && crisisAlerts.length > 0 ? (
          <div className="space-y-3">
            {crisisAlerts.slice(0, 3).map((alert: any) => (
              <div key={alert._id} className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                <div>
                  <p className="font-medium text-red-800 text-sm">{alert.alertType.replace('_', ' ').toUpperCase()}</p>
                  <p className="text-xs text-red-500">{new Date(alert._creationTime).toLocaleDateString()}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  alert.severity === 'critical' ? 'bg-red-100 text-red-700' :
                  alert.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                  'bg-amber-100 text-amber-700'
                }`}>{alert.severity}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-400 text-sm py-4 text-center">No active crisis alerts</p>
        )}
      </motion.div>
    </div>
  );
}

/* ── Reports Tab ── */
function ReportsTab({ reports, onUpdateReport, onSuspendUser }: any) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Content Reports</h2>
        <p className="text-xs text-gray-400 mt-0.5">Review and moderate user reports</p>
      </div>

      {reports && reports.length > 0 ? (
        <div className="space-y-4">
          {reports.map((report: any) => (
            <motion.div key={report._id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
              initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-gray-900 capitalize">
                    {report.reportType.replace('_', ' ')} Report
                  </h4>
                  <p className="text-xs text-gray-500">
                    Reported by: {report.reporter?.email?.split('@')[0] || "Anonymous"}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Date: {new Date(report._creationTime).toLocaleDateString()}
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-red-50 text-red-600 rounded-full text-xs font-semibold">
                  {report.status}
                </span>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                <h5 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Report Details</h5>
                <p className="text-sm text-gray-700">{report.description}</p>
              </div>

              {report.reportedUser && (
                <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                  <h5 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Reported User</h5>
                  <p className="text-sm text-gray-700">
                    {report.reportedUser.email?.split('@')[0] || "Anonymous"}
                  </p>
                </div>
              )}

              {report.reportedMessage && (
                <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                  <h5 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Reported Message</h5>
                  <p className="text-sm text-gray-700 italic">"{report.reportedMessage.text}"</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <motion.button onClick={() => onUpdateReport(report._id, "reviewed")}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Mark Reviewed
                </motion.button>
                <motion.button onClick={() => onUpdateReport(report._id, "resolved", "Warning issued")}
                  className="px-4 py-2 bg-amber-500 text-white text-xs font-semibold rounded-xl hover:bg-amber-600 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Issue Warning
                </motion.button>
                <motion.button onClick={() => onUpdateReport(report._id, "resolved", "Content removed")}
                  className="px-4 py-2 bg-orange-500 text-white text-xs font-semibold rounded-xl hover:bg-orange-600 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Remove Content
                </motion.button>
                {report.reportedUserId && (
                  <motion.button onClick={() => onSuspendUser(report.reportedUserId, `Violation: ${report.reportType}`)}
                    className="px-4 py-2 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 transition-colors"
                    whileTap={{ scale: 0.97 }}>
                    Suspend User
                  </motion.button>
                )}
                <motion.button onClick={() => onUpdateReport(report._id, "resolved", "No action needed")}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Dismiss
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
          <p className="text-gray-400 text-sm">No pending reports</p>
        </div>
      )}
    </div>
  );
}

/* ── Crisis Tab ── */
function CrisisTab({ alerts, onUpdateAlert }: any) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Crisis Alerts</h2>
        <p className="text-xs text-gray-400 mt-0.5">Respond to active crisis situations</p>
      </div>

      <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-800 text-sm">Crisis Response Protocol</h3>
            <p className="text-red-600 text-xs mt-1 leading-relaxed">
              Crisis alerts require immediate attention. Escalate to emergency services when necessary.
            </p>
          </div>
        </div>
      </div>

      {alerts && alerts.length > 0 ? (
        <div className="space-y-4">
          {alerts.map((alert: any) => (
            <motion.div key={alert._id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm border-l-4 border-l-red-400"
              initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">
                    {alert.alertType.replace('_', ' ').toUpperCase()} Alert
                  </h4>
                  <p className="text-xs text-gray-500">
                    User: {alert.userProfile?.anonymousUsername || "Anonymous"}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    Created: {new Date(alert._creationTime).toLocaleString()}
                  </p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                  alert.severity === 'critical' ? 'bg-red-50 text-red-700' :
                  alert.severity === 'high' ? 'bg-orange-50 text-orange-700' :
                  alert.severity === 'medium' ? 'bg-amber-50 text-amber-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {alert.severity} severity
                </span>
              </div>

              {alert.description && (
                <div className="p-4 bg-gray-50 rounded-xl mb-4">
                  <p className="text-sm text-gray-700">{alert.description}</p>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <motion.button onClick={() => onUpdateAlert(alert._id, "resolved")}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Mark Resolved
                </motion.button>
                <motion.button onClick={() => onUpdateAlert(alert._id, "escalated")}
                  className="px-4 py-2 bg-orange-500 text-white text-xs font-semibold rounded-xl hover:bg-orange-600 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Escalate to Admin
                </motion.button>
                <a href="tel:911"
                  className="px-4 py-2 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 transition-colors inline-block">
                  Call Emergency Services
                </a>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
          <p className="text-gray-400 text-sm">No active crisis alerts</p>
        </div>
      )}
    </div>
  );
}

/* ── Chat Moderation Tab ── */
function ChatModerationTab({ chatRooms }: any) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Chat Room Overview</h2>
        <p className="text-xs text-gray-400 mt-0.5">Monitor and moderate community chat rooms</p>
      </div>

      {chatRooms && chatRooms.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {chatRooms.map((room: any) => (
            <motion.div key={room._id}
              className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm"
              initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
              whileHover={{ y: -3, boxShadow: "0 8px 24px rgba(0,0,0,0.06)" }}>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-gray-900 text-sm">{room.name}</h4>
                <div className="flex items-center gap-1.5">
                  <span className={`w-2 h-2 rounded-full ${room.isActive ? "bg-emerald-500" : "bg-gray-300"}`} />
                  <span className="text-xs text-gray-500">{room.isActive ? "Active" : "Inactive"}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-500 mb-4">
                <p>Type: <span className="capitalize text-gray-700">{room.type}</span></p>
                <p>Moderated: <span className="text-gray-700">{room.moderated ? "Yes" : "No"}</span></p>
                {room.maxParticipants && <p>Max participants: <span className="text-gray-700">{room.maxParticipants}</span></p>}
              </div>

              <div className="flex gap-2">
                <motion.button
                  className="flex-1 px-3 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Monitor
                </motion.button>
                <motion.button
                  className="flex-1 px-3 py-2 border border-gray-200 text-gray-600 rounded-xl text-xs font-semibold hover:bg-gray-50 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Settings
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
          <p className="text-gray-400 text-sm">No chat rooms available</p>
        </div>
      )}

      {/* Moderation Tools */}
      <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
        initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
        <h3 className="text-base font-bold text-gray-900 mb-4">Moderation Tools</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { title: "Message Filtering", desc: "Auto-detect inappropriate content", btn: "Configure Filters", color: "bg-indigo-600 hover:bg-indigo-700" },
            { title: "User Timeouts", desc: "Temporarily restrict users", btn: "Manage Timeouts", color: "bg-amber-500 hover:bg-amber-600" },
            { title: "Room Controls", desc: "Lock, unlock, or archive rooms", btn: "Room Settings", color: "bg-purple-600 hover:bg-purple-700" },
          ].map(({ title, desc, btn, color }) => (
            <div key={title} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
              <h4 className="font-semibold text-gray-900 text-sm mb-1">{title}</h4>
              <p className="text-xs text-gray-500 mb-3">{desc}</p>
              <motion.button className={`w-full px-3 py-2 ${color} text-white text-xs font-semibold rounded-xl transition-colors`}
                whileTap={{ scale: 0.97 }}>
                {btn}
              </motion.button>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
