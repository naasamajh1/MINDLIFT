import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get current user profile
export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (!user) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return { ...user, profile };
  },
});

// Create user profile after signup
export const createUserProfile = mutation({
  args: {
    role: v.union(v.literal("user"), v.literal("therapist")),
    anonymousUsername: v.optional(v.string()),
    privacyMode: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if profile already exists
    const existingProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existingProfile) {
      throw new Error("Profile already exists");
    }

    return await ctx.db.insert("userProfiles", {
      userId,
      role: args.role,
      anonymousUsername: args.anonymousUsername,
      privacyMode: args.privacyMode ?? false,
      subscriptionPlan: "free",
      isActive: true,
    });
  },
});

// Update user profile
export const updateUserProfile = mutation({
  args: {
    anonymousUsername: v.optional(v.string()),
    privacyMode: v.optional(v.boolean()),
    moodBaseline: v.optional(v.number()),
    goals: v.optional(v.array(v.string())),
    triggers: v.optional(v.array(v.string())),
    supportPreferences: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!profile) throw new Error("Profile not found");

    return await ctx.db.patch(profile._id, {
      ...args,
    });
  },
});

// Get all therapists
export const getTherapists = query({
  args: {
    specialty: v.optional(v.string()),
    language: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const therapistProfiles = await ctx.db
      .query("userProfiles")
      .withIndex("by_role", (q) => q.eq("role", "therapist"))
      .filter((q) => q.eq(q.field("isActive"), true))
      .collect();

    const therapists = [];
    for (const profile of therapistProfiles) {
      const user = await ctx.db.get(profile.userId);
      const therapistDetails = await ctx.db
        .query("therapistProfiles")
        .withIndex("by_therapist", (q) => q.eq("therapistId", profile.userId))
        .filter((q) => q.eq(q.field("verificationStatus"), "approved"))
        .unique();

      if (user && therapistDetails) {
        // Filter by specialty if provided
        if (args.specialty && !therapistDetails.specialties.includes(args.specialty)) {
          continue;
        }

        // Filter by language if provided
        if (args.language && !therapistDetails.languages.includes(args.language)) {
          continue;
        }

        therapists.push({
          ...user,
          profile,
          therapistDetails,
        });
      }
    }

    return therapists;
  },
});

// Get therapist by ID
export const getTherapistById = query({
  args: { therapistId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.therapistId);
    if (!user) return null;

    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.therapistId))
      .unique();

    const therapistDetails = await ctx.db
      .query("therapistProfiles")
      .withIndex("by_therapist", (q) => q.eq("therapistId", args.therapistId))
      .unique();

    if (!profile || !therapistDetails || profile.role !== "therapist") {
      return null;
    }

    return {
      ...user,
      profile,
      therapistDetails,
    };
  },
});
