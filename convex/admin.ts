import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Verify therapist (admin only)
export const verifyTherapist = mutation({
  args: {
    therapistId: v.id("users"),
    status: v.union(v.literal("approved"), v.literal("rejected")),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check admin role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.role !== "admin") {
      throw new Error("Access denied");
    }

    const therapistProfile = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", args.therapistId))
      .unique();

    if (!therapistProfile) throw new Error("Therapist profile not found");

    return await ctx.db.patch(therapistProfile._id, {
      verificationStatus: args.status,
    });
  },
});

// Get pending therapist verifications
export const getPendingVerifications = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check admin role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.role !== "admin") {
      throw new Error("Access denied");
    }

    const pendingProfiles = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_verification", (q) => q.eq("verificationStatus", "pending"))
      .collect();

    // Get user info for each profile
    const profilesWithUsers = [];
    for (const profile of pendingProfiles) {
      const user = await ctx.db.get(profile.therapistId);
      if (user) {
        profilesWithUsers.push({
          ...profile,
          user,
        });
      }
    }

    return profilesWithUsers;
  },
});

// Get platform statistics
export const getPlatformStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check admin role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.role !== "admin") {
      throw new Error("Access denied");
    }

    // Get user counts by role
    const allProfiles = await ctx.db.query("userProfiles").collect();
    const userCounts = {
      users: allProfiles.filter(p => p.role === "user").length,
      therapists: allProfiles.filter(p => p.role === "therapist").length,
      moderators: allProfiles.filter(p => p.role === "moderator").length,
      admins: allProfiles.filter(p => p.role === "admin").length,
    };

    // Get session counts
    const allSessions = await ctx.db.query("sessions").collect();
    const sessionCounts = {
      total: allSessions.length,
      completed: allSessions.filter(s => s.status === "completed").length,
      scheduled: allSessions.filter(s => s.status === "scheduled").length,
      cancelled: allSessions.filter(s => s.status === "cancelled").length,
    };

    // Get crisis alert counts
    const allAlerts = await ctx.db.query("crisisAlerts").collect();
    const alertCounts = {
      total: allAlerts.length,
      active: allAlerts.filter(a => a.status === "active").length,
      resolved: allAlerts.filter(a => a.status === "resolved").length,
    };

    // Get report counts
    const allReports = await ctx.db.query("reports").collect();
    const reportCounts = {
      total: allReports.length,
      pending: allReports.filter(r => r.status === "pending").length,
      resolved: allReports.filter(r => r.status === "resolved").length,
    };

    return {
      userCounts,
      sessionCounts,
      alertCounts,
      reportCounts,
    };
  },
});

// Get all reports (admin/moderator)
export const getReports = query({
  args: {
    status: v.optional(v.union(v.literal("pending"), v.literal("reviewed"), v.literal("resolved"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || !["moderator", "admin"].includes(userProfile.role)) {
      throw new Error("Access denied");
    }

    let query = ctx.db.query("reports");

    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }

    const reports = await query.order("desc").collect();

    // Get user info for each report
    const reportsWithUsers = [];
    for (const report of reports) {
      const reporter = await ctx.db.get(report.reporterId);
      const reportedUser = report.reportedUserId ? await ctx.db.get(report.reportedUserId) : null;
      const reportedMessage = report.reportedMessageId ? await ctx.db.get(report.reportedMessageId) : null;

      reportsWithUsers.push({
        ...report,
        reporter,
        reportedUser,
        reportedMessage,
      });
    }

    return reportsWithUsers;
  },
});

// Update report status
export const updateReportStatus = mutation({
  args: {
    reportId: v.id("reports"),
    status: v.union(v.literal("reviewed"), v.literal("resolved")),
    action: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || !["moderator", "admin"].includes(userProfile.role)) {
      throw new Error("Access denied");
    }

    return await ctx.db.patch(args.reportId, {
      status: args.status,
      moderatorId: userId,
      action: args.action,
    });
  },
});

// Suspend user (admin/moderator)
export const suspendUser = mutation({
  args: {
    userId: v.id("users"),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    if (!currentUserId) throw new Error("Not authenticated");

    // Check role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", currentUserId))
      .unique();

    if (!userProfile || !["moderator", "admin"].includes(userProfile.role)) {
      throw new Error("Access denied");
    }

    const targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (!targetProfile) throw new Error("User profile not found");

    return await ctx.db.patch(targetProfile._id, {
      isActive: false,
    });
  },
});
