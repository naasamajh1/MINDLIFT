import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { UsersTab } from "./UsersTab";
import { SignOutButton } from "../SignOutButton";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, CheckCircle, Flag, AlertTriangle,
  Users, Bell, LogOut, ChevronRight
} from "lucide-react";

const TABS = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "verifications", label: "Verifications", Icon: CheckCircle },
  { id: "reports", label: "Reports", Icon: Flag },
  { id: "crisis", label: "Crisis Mgmt", Icon: AlertTriangle },
  { id: "users", label: "Users", Icon: Users },
];

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const user = useQuery(api.users.getCurrentUser);
  const platformStats = useQuery(api.admin.getPlatformStats);
  const pendingVerifications = useQuery(api.admin.getPendingVerifications);
  const reports = useQuery(api.admin.getReports, { status: "pending" });
  const crisisAlerts = useQuery(api.crisis.getCrisisAlerts, { status: "active" });

  const verifyTherapist = useMutation(api.admin.verifyTherapist);
  const updateReportStatus = useMutation(api.admin.updateReportStatus);

  const handleVerifyTherapist = async (therapistId: string, status: "approved" | "rejected") => {
    try {
      await verifyTherapist({ therapistId: therapistId as any, status });
      toast.success(`Therapist ${status} successfully`);
    } catch (error) {
      toast.error(`Failed to ${status} therapist`);
      console.error(error);
    }
  };

  const handleUpdateReport = async (reportId: string, status: "reviewed" | "resolved", action?: string) => {
    try {
      await updateReportStatus({ reportId: reportId as any, status, action });
      toast.success("Report updated successfully");
    } catch (error) {
      toast.error("Failed to update report");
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

  const name = user.name || user.email?.split("@")[0] || "Admin";
  const verificationCount = pendingVerifications?.length || 0;
  const reportCount = reports?.length || 0;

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
              {id === "verifications" && verificationCount > 0 && (
                <span className="ml-auto bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {verificationCount}
                </span>
              )}
              {id === "reports" && reportCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {reportCount}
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
              <p className="text-xs text-gray-400 truncate">Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 ml-[240px]">
        {/* Header */}
        <div className="bg-white/95 backdrop-blur-xl border-b border-gray-100 px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-xs text-gray-400 mt-0.5">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} · Platform management & oversight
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
              {activeTab === "overview" && <OverviewTab stats={platformStats} />}
              {activeTab === "verifications" && (
                <VerificationsTab
                  verifications={pendingVerifications}
                  onVerify={handleVerifyTherapist}
                />
              )}
              {activeTab === "reports" && (
                <ReportsTab
                  reports={reports}
                  onUpdateReport={handleUpdateReport}
                />
              )}
              {activeTab === "crisis" && <CrisisTab alerts={crisisAlerts} />}
              {activeTab === "users" && <UsersTab />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/* ── Overview Tab ── */
function OverviewTab({ stats }: any) {
  const STAT_CARDS = [
    { label: "TOTAL USERS", value: stats?.userCounts?.users || 0, sub: "Registered users", bar: "bg-indigo-500" },
    { label: "THERAPISTS", value: stats?.userCounts?.therapists || 0, sub: "Verified therapists", bar: "bg-emerald-500" },
    { label: "TOTAL SESSIONS", value: stats?.sessionCounts?.total || 0, sub: "All-time sessions", bar: "bg-blue-500" },
    { label: "ACTIVE ALERTS", value: stats?.alertCounts?.active || 0, sub: "Require attention", bar: "bg-amber-500" },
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

      {/* Detailed Stats */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.28 }}>
          <h3 className="text-base font-bold text-gray-900 mb-4">Session Statistics</h3>
          {stats?.sessionCounts && (
            <div className="space-y-3">
              {[
                { label: "Completed", value: stats.sessionCounts.completed, color: "text-emerald-600" },
                { label: "Scheduled", value: stats.sessionCounts.scheduled, color: "text-blue-600" },
                { label: "Cancelled", value: stats.sessionCounts.cancelled, color: "text-red-500" },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm text-gray-600">{item.label}</span>
                  <span className={`font-semibold ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
          initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }}>
          <h3 className="text-base font-bold text-gray-900 mb-4">User Roles</h3>
          {stats?.userCounts && (
            <div className="space-y-3">
              {[
                { label: "Users", value: stats.userCounts.users, color: "text-indigo-600" },
                { label: "Therapists", value: stats.userCounts.therapists, color: "text-emerald-600" },
                { label: "Moderators", value: stats.userCounts.moderators, color: "text-blue-600" },
                { label: "Admins", value: stats.userCounts.admins, color: "text-purple-600" },
              ].map((item) => (
                <div key={item.label} className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                  <span className="text-sm text-gray-600">{item.label}</span>
                  <span className={`font-semibold ${item.color}`}>{item.value}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

/* ── Verifications Tab ── */
function VerificationsTab({ verifications, onVerify }: any) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Pending Therapist Verifications</h2>
        <p className="text-xs text-gray-400 mt-0.5">Review and approve therapist applications</p>
      </div>

      {verifications && verifications.length > 0 ? (
        <div className="space-y-4">
          {verifications.map((verification: any) => (
            <motion.div key={verification._id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm"
              initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h4 className="font-semibold text-gray-900">
                    Dr. {verification.user?.name || verification.user?.email?.split('@')[0]}
                  </h4>
                  <p className="text-xs text-gray-500">{verification.user?.email}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Applied: {new Date(verification._creationTime).toLocaleDateString()}
                  </p>
                </div>
                <span className="px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-semibold">
                  Pending Review
                </span>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                <h5 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">License Information</h5>
                <p className="text-sm text-gray-700"><strong>License Number:</strong> {verification.licenseNumber}</p>
                <p className="text-sm text-gray-700 mt-1"><strong>Specialties:</strong> {verification.specialties?.join(", ")}</p>
                <p className="text-sm text-gray-700 mt-1"><strong>Languages:</strong> {verification.languages?.join(", ")}</p>
              </div>

              <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                <h5 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Professional Bio</h5>
                <p className="text-sm text-gray-700">{verification.bio}</p>
              </div>

              <div className="flex gap-3">
                <motion.button onClick={() => onVerify(verification.therapistId, "approved")}
                  className="flex-1 py-2.5 bg-emerald-600 text-white text-sm font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Approve
                </motion.button>
                <motion.button onClick={() => onVerify(verification.therapistId, "rejected")}
                  className="flex-1 py-2.5 bg-red-500 text-white text-sm font-semibold rounded-xl hover:bg-red-600 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Reject
                </motion.button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 border border-gray-100 shadow-sm text-center">
          <p className="text-gray-400 text-sm">No pending verifications</p>
        </div>
      )}
    </div>
  );
}

/* ── Reports Tab ── */
function ReportsTab({ reports, onUpdateReport }: any) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Pending Reports</h2>
        <p className="text-xs text-gray-400 mt-0.5">Review and resolve user reports</p>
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
                <h5 className="text-xs font-semibold text-gray-500 tracking-wider uppercase mb-2">Description</h5>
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

              <div className="flex flex-wrap gap-2">
                <motion.button onClick={() => onUpdateReport(report._id, "reviewed")}
                  className="px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Mark Reviewed
                </motion.button>
                <motion.button onClick={() => onUpdateReport(report._id, "resolved", "Warning issued")}
                  className="px-4 py-2 bg-emerald-600 text-white text-xs font-semibold rounded-xl hover:bg-emerald-700 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Resolve
                </motion.button>
                <motion.button onClick={() => onUpdateReport(report._id, "resolved", "User suspended")}
                  className="px-4 py-2 bg-red-500 text-white text-xs font-semibold rounded-xl hover:bg-red-600 transition-colors"
                  whileTap={{ scale: 0.97 }}>
                  Suspend User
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
function CrisisTab({ alerts }: any) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Crisis Management</h2>
        <p className="text-xs text-gray-400 mt-0.5">Monitor and oversee all crisis alerts</p>
      </div>

      <div className="bg-red-50 border border-red-100 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <AlertTriangle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-red-800 text-sm">Crisis Response Protocol</h3>
            <p className="text-red-600 text-xs mt-1 leading-relaxed">
              Crisis alerts require immediate attention. Ensure proper escalation and response. Contact emergency services for imminent danger.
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
                  'bg-amber-50 text-amber-700'
                }`}>
                  {alert.severity} severity
                </span>
              </div>

              {alert.description && (
                <div className="p-4 bg-gray-50 rounded-xl mb-3">
                  <p className="text-sm text-gray-700">{alert.description}</p>
                </div>
              )}

              {alert.assignedTherapistId && (
                <p className="text-xs text-gray-500 mb-3">✅ Assigned to therapist</p>
              )}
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
