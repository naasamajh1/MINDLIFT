import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get all users (admin only)
export const getAllUsers = query({
  args: {
    role: v.optional(v.union(v.literal("user"), v.literal("therapist"), v.literal("moderator"), v.literal("admin"))),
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

    let query = ctx.db.query("userProfiles");

    if (args.role) {
      query = query.filter((q) => q.eq(q.field("role"), args.role));
    }

    const profiles = await query.collect();

    // Get user info for each profile
    const usersWithProfiles = [];
    for (const profile of profiles) {
      const user = await ctx.db.get(profile.userId);
      if (user) {
        // Get therapist details if applicable
        let therapistDetails = null;
        if (profile.role === "therapist") {
          therapistDetails = await ctx.db
            .query("therapistProfiles")
            .withIndex("by_therapist", (q) => q.eq("therapistId", profile.userId))
            .unique();
        }

        usersWithProfiles.push({
          ...user,
          profile,
          therapistDetails,
        });
      }
    }

    return usersWithProfiles;
  },
});

// Update user role (admin only)
export const updateUserRole = mutation({
  args: {
    userId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("therapist"), v.literal("moderator"), v.literal("admin")),
  },
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    if (!currentUserId) throw new Error("Not authenticated");

    // Check admin role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", currentUserId))
      .unique();

    if (!userProfile || userProfile.role !== "admin") {
      throw new Error("Access denied");
    }

    const targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (!targetProfile) throw new Error("User profile not found");

    return await ctx.db.patch(targetProfile._id, {
      role: args.role,
    });
  },
});

// Toggle user active status (admin only)
export const toggleUserStatus = mutation({
  args: {
    userId: v.id("users"),
    isActive: v.boolean(),
  },
  handler: async (ctx, args) => {
    const currentUserId = await getAuthUserId(ctx);
    if (!currentUserId) throw new Error("Not authenticated");

    // Check admin role
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", currentUserId))
      .unique();

    if (!userProfile || userProfile.role !== "admin") {
      throw new Error("Access denied");
    }

    const targetProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();

    if (!targetProfile) throw new Error("User profile not found");

    return await ctx.db.patch(targetProfile._id, {
      isActive: args.isActive,
    });
  },
});
