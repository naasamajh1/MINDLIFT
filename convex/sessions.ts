import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Book a session with a therapist
export const bookSession = mutation({
  args: {
    therapistId: v.id("users"),
    requestedDatetime: v.number(),
    duration: v.number(),
    sessionType: v.union(v.literal("video"), v.literal("chat"), v.literal("phone")),
    userNotes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get therapist details for pricing
    const therapistProfile = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", args.therapistId))
      .unique();

    if (!therapistProfile || therapistProfile.verificationStatus !== "approved") {
      throw new Error("Therapist not available");
    }

    // Calculate price based on duration
    const price = (therapistProfile.sessionPrice * args.duration) / 60; // Price per minute

    return await ctx.db.insert("bookings", {
      userId,
      therapistId: args.therapistId,
      requestedDatetime: args.requestedDatetime,
      duration: args.duration,
      sessionType: args.sessionType,
      status: "pending",
      userNotes: args.userNotes,
      price,
    });
  },
});

// Get user's sessions
export const getUserSessions = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    // Get therapist details for each session
    const sessionsWithTherapists = [];
    for (const session of sessions) {
      const therapist = await ctx.db.get(session.therapistId);
      const therapistProfile = await ctx.db
        .query("therapistProfiles")
        .withIndex("by_therapist", (q) => q.eq("therapistId", session.therapistId))
        .unique();

      sessionsWithTherapists.push({
        ...session,
        therapist,
        therapistProfile,
      });
    }

    return sessionsWithTherapists;
  },
});

// Get therapist's sessions
export const getTherapistSessions = query({
  args: {
    status: v.optional(v.union(v.literal("scheduled"), v.literal("completed"), v.literal("cancelled"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    let query = ctx.db
      .query("sessions")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId));

    if (args.status) {
      query = query.filter((q) => q.eq(q.field("status"), args.status));
    }

    const sessions = await query.order("desc").collect();

    // Get user details for each session
    const sessionsWithUsers = [];
    for (const session of sessions) {
      const user = await ctx.db.get(session.userId);
      const userProfile = await ctx.db
        .query("userProfiles")
        .withIndex("by_user", (q) => q.eq("userId", session.userId))
        .unique();

      sessionsWithUsers.push({
        ...session,
        user,
        userProfile,
      });
    }

    return sessionsWithUsers;
  },
});

// Update session notes (therapist only)
export const updateSessionNotes = mutation({
  args: {
    sessionId: v.id("sessions"),
    notesPrivate: v.optional(v.string()),
    notesShared: v.optional(v.string()),
    riskLevel: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("crisis"))),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    if (session.therapistId !== userId) {
      throw new Error("Access denied");
    }

    // If risk level is crisis, create crisis alert
    if (args.riskLevel === "crisis") {
      await ctx.db.insert("crisisAlerts", {
        userId: session.userId,
        alertType: "emergency",
        description: "High risk identified during therapy session",
        status: "active",
        assignedTherapistId: userId,
        severity: "high",
        resolved: false,
      });
    }

    return await ctx.db.patch(args.sessionId, {
      notesPrivate: args.notesPrivate,
      notesShared: args.notesShared,
      riskLevel: args.riskLevel,
    });
  },
});

// Complete session
export const completeSession = mutation({
  args: {
    sessionId: v.id("sessions"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    if (session.therapistId !== userId) {
      throw new Error("Access denied");
    }

    // Update session status
    await ctx.db.patch(args.sessionId, {
      status: "completed",
    });

    // Update therapist's total sessions count
    const therapistProfile = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .unique();

    if (therapistProfile) {
      await ctx.db.patch(therapistProfile._id, {
        totalSessions: (therapistProfile.totalSessions || 0) + 1,
      });
    }

    return session;
  },
});

// Cancel session
export const cancelSession = mutation({
  args: {
    sessionId: v.id("sessions"),
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const session = await ctx.db.get(args.sessionId);
    if (!session) throw new Error("Session not found");

    // Allow both user and therapist to cancel
    if (session.userId !== userId && session.therapistId !== userId) {
      throw new Error("Access denied");
    }

    return await ctx.db.patch(args.sessionId, {
      status: "cancelled",
    });
  },
});
