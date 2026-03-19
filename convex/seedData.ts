import { mutation } from "./_generated/server";
import { v } from "convex/values";

// Seed initial data for testing (admin only)
export const seedInitialData = mutation({
  args: {},
  handler: async (ctx) => {
    // Create sample chat rooms
    const moodRoom = await ctx.db.insert("chatRooms", {
      name: "Daily Mood Check-in",
      type: "mood",
      moderated: true,
      isActive: true,
      maxParticipants: 50,
      tags: ["mood", "daily", "support"],
    });

    const anxietyRoom = await ctx.db.insert("chatRooms", {
      name: "Anxiety Support Group",
      type: "topic",
      moderated: true,
      isActive: true,
      maxParticipants: 30,
      tags: ["anxiety", "support", "coping"],
    });

    const generalRoom = await ctx.db.insert("chatRooms", {
      name: "General Mental Health",
      type: "topic",
      moderated: false,
      isActive: true,
      maxParticipants: 100,
      tags: ["general", "mental health", "discussion"],
    });

    return {
      message: "Sample data created successfully",
      rooms: [moodRoom, anxietyRoom, generalRoom],
    };
  },
});
