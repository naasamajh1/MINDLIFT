import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Create crisis alert
export const createCrisisAlert = mutation({
  args: {
    alertType: v.union(v.literal("self_harm"), v.literal("suicide"), v.literal("emergency")),
    description: v.optional(v.string()),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("critical")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Try to find user's assigned therapist
    const recentSessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(1);

    const assignedTherapistId = recentSessions.length > 0 ? recentSessions[0].therapistId : undefined;

    return await ctx.db.insert("crisisAlerts", {
      userId,
      alertType: args.alertType,
      description: args.description,
      status: "active",
      assignedTherapistId,
      severity: args.severity,
      resolved: false,
    });
  },
});

// Get crisis alerts (for therapists/moderators/admins)
export const getCrisisAlerts = query({
  args: {
    status: v.optional(v.union(v.literal("active"), v.literal("resolved"), v.literal("escalated"))),
    assignedToMe: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check user role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || !["therapist", "moderator", "admin"].includes(userProfile.role)) {
      throw new Error("Access denied");
    }

    let query = ctx.db.query("crisisAlerts");

    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }

    if (args.assignedToMe) {
      query = query.filter((q) => q.eq(q.field("assignedTherapistId"), userId));
    }

    const alerts = await query.order("desc").collect();

    // Get user info for each alert
    const alertsWithUsers = [];
    for (const alert of alerts) {
      const user = await ctx.db.get(alert.userId);
      const userProfile = await ctx.db
        .query("userProfiles")
        .withIndex("by_user", (q) => q.eq("userId", alert.userId))
        .unique();

      alertsWithUsers.push({
        ...alert,
        user,
        userProfile,
      });
    }

    return alertsWithUsers;
  },
});

// Update crisis alert status
export const updateCrisisAlert = mutation({
  args: {
    alertId: v.id("crisisAlerts"),
    status: v.union(v.literal("active"), v.literal("resolved"), v.literal("escalated")),
    moderatorId: v.optional(v.id("users")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check user role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || !["therapist", "moderator", "admin"].includes(userProfile.role)) {
      throw new Error("Access denied");
    }

    const alert = await ctx.db.get(args.alertId);
    if (!alert) throw new Error("Crisis alert not found");

    return await ctx.db.patch(args.alertId, {
      status: args.status,
      moderatorId: args.moderatorId || userId,
      resolved: args.status === "resolved",
    });
  },
});

// Get crisis resources
export const getCrisisResources = query({
  args: {},
  handler: async () => {
    return {
      hotlines: [
        {
          name: "National Suicide Prevention Lifeline",
          number: "988",
          description: "24/7 crisis support",
        },
        {
          name: "Crisis Text Line",
          number: "Text HOME to 741741",
          description: "24/7 text-based crisis support",
        },
        {
          name: "SAMHSA National Helpline",
          number: "1-800-662-4357",
          description: "Mental health and substance abuse support",
        },
      ],
      emergencyContacts: [
        {
          name: "Emergency Services",
          number: "911",
          description: "Immediate emergency response",
        },
      ],
      onlineResources: [
        {
          name: "Crisis Chat",
          url: "https://suicidepreventionlifeline.org/chat/",
          description: "Online crisis chat support",
        },
      ],
    };
  },
});
