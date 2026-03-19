import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Create therapist profile
export const createTherapistProfile = mutation({
  args: {
    licenseNumber: v.string(),
    specialties: v.array(v.string()),
    languages: v.array(v.string()),
    sessionPrice: v.number(),
    bio: v.string(),
    availabilityCalendar: v.optional(v.object({
      monday: v.array(v.string()),
      tuesday: v.array(v.string()),
      wednesday: v.array(v.string()),
      thursday: v.array(v.string()),
      friday: v.array(v.string()),
      saturday: v.array(v.string()),
      sunday: v.array(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Verify user has therapist role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.role !== "therapist") {
      throw new Error("User must have therapist role");
    }

    // Check if therapist profile already exists
    const existingProfile = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .unique();

    if (existingProfile) {
      throw new Error("Therapist profile already exists");
    }

    return await ctx.db.insert("therapistProfiles", {
      therapistId: userId,
      licenseNumber: args.licenseNumber,
      verificationStatus: "pending",
      specialties: args.specialties,
      languages: args.languages,
      sessionPrice: args.sessionPrice,
      bio: args.bio,
      rating: 0,
      totalSessions: 0,
      availabilityCalendar: args.availabilityCalendar,
      therapistPlan: "basic",
    });
  },
});

// Update therapist profile
export const updateTherapistProfile = mutation({
  args: {
    specialties: v.optional(v.array(v.string())),
    languages: v.optional(v.array(v.string())),
    sessionPrice: v.optional(v.number()),
    bio: v.optional(v.string()),
    availabilityCalendar: v.optional(v.object({
      monday: v.array(v.string()),
      tuesday: v.array(v.string()),
      wednesday: v.array(v.string()),
      thursday: v.array(v.string()),
      friday: v.array(v.string()),
      saturday: v.array(v.string()),
      sunday: v.array(v.string()),
    })),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const therapistProfile = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .unique();

    if (!therapistProfile) throw new Error("Therapist profile not found");

    return await ctx.db.patch(therapistProfile._id, {
      ...args,
    });
  },
});

// Get therapist dashboard data
export const getTherapistDashboard = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Verify therapist role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || userProfile.role !== "therapist") {
      throw new Error("Access denied");
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get today's sessions
    const todaySessions = await ctx.db
      .query("sessions")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .filter((q) => 
        q.and(
          q.gte(q.field("datetime"), today.getTime()),
          q.lt(q.field("datetime"), tomorrow.getTime())
        )
      )
      .collect();

    // Get pending bookings
    const pendingBookings = await ctx.db
      .query("bookings")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .filter((q) => q.eq(q.field("status"), "pending"))
      .collect();

    // Get crisis alerts assigned to this therapist
    const crisisAlerts = await ctx.db
      .query("crisisAlerts")
      .withIndex("by_assigned_therapist", (q) => q.eq("assignedTherapistId", userId))
      .filter((q) => q.eq(q.field("status"), "active"))
      .collect();

    // Get upcoming sessions (next 7 days)
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const upcomingSessions = await ctx.db
      .query("sessions")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .filter((q) => 
        q.and(
          q.gte(q.field("datetime"), tomorrow.getTime()),
          q.lt(q.field("datetime"), nextWeek.getTime())
        )
      )
      .collect();

    return {
      todaySessions,
      pendingBookings,
      crisisAlerts,
      upcomingSessions,
    };
  },
});

// Get therapist's clients
export const getTherapistClients = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get all sessions for this therapist
    const sessions = await ctx.db
      .query("sessions")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .collect();

    // Get unique client IDs
    const clientIds = [...new Set(sessions.map(s => s.userId))];

    // Get client profiles
    const clients = [];
    for (const clientId of clientIds) {
      const user = await ctx.db.get(clientId);
      const profile = await ctx.db
        .query("userProfiles")
        .withIndex("by_user", (q) => q.eq("userId", clientId))
        .unique();

      if (user && profile) {
        // Get latest session
        const latestSession = sessions
          .filter(s => s.userId === clientId)
          .sort((a, b) => b.datetime - a.datetime)[0];

        clients.push({
          ...user,
          profile,
          latestSession,
          totalSessions: sessions.filter(s => s.userId === clientId).length,
        });
      }
    }

    return clients;
  },
});

// Accept or decline booking
export const respondToBooking = mutation({
  args: {
    bookingId: v.id("bookings"),
    response: v.union(v.literal("accepted"), v.literal("declined")),
    therapistResponse: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const booking = await ctx.db.get(args.bookingId);
    if (!booking) throw new Error("Booking not found");

    if (booking.therapistId !== userId) {
      throw new Error("Access denied");
    }

    // Update booking status
    await ctx.db.patch(args.bookingId, {
      status: args.response,
      therapistResponse: args.therapistResponse,
    });

    // If accepted, create session
    if (args.response === "accepted") {
      await ctx.db.insert("sessions", {
        userId: booking.userId,
        therapistId: booking.therapistId,
        datetime: booking.requestedDatetime,
        duration: booking.duration,
        status: "scheduled",
        sessionType: booking.sessionType,
        price: booking.price,
      });
    }

    return booking;
  },
});

// Get current therapist profile
export const getCurrentTherapistProfile = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    return await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", userId))
      .unique();
  },
});
