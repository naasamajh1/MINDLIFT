import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Helper to get the start and end of the day in UTC loosely
function getDayBounds(timestamp: number = Date.now()) {
  const d = new Date(timestamp);
  d.setHours(0, 0, 0, 0);
  const startOfDay = d.getTime();
  d.setHours(23, 59, 59, 999);
  const endOfDay = d.getTime();
  return { startOfDay, endOfDay };
}

// Log or update today's mood entry
export const logMood = mutation({
  args: {
    moodScore: v.number(),
    notes: v.optional(v.string()),
    triggers: v.optional(v.array(v.string())),
    activities: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Validate mood score (1-10)
    if (args.moodScore < 1 || args.moodScore > 10) {
      throw new Error("Mood score must be between 1 and 10");
    }

    // Check for crisis indicators
    if (args.moodScore <= 2) {
      // Create crisis alert for very low mood
      await ctx.db.insert("crisisAlerts", {
        userId,
        alertType: "self_harm",
        description: `Very low mood score: ${args.moodScore}. Notes: ${args.notes || "None"}`,
        status: "active",
        severity: "medium",
        resolved: false,
      });
    }

    const { startOfDay, endOfDay } = getDayBounds();

    // Check if user already logged mood today
    const existingLog = await ctx.db
      .query("moodLogs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) =>
        q.and(
          q.gte(q.field("_creationTime"), startOfDay),
          q.lte(q.field("_creationTime"), endOfDay)
        )
      )
      .unique();

    if (existingLog) {
      // Update existing mood log
      return await ctx.db.patch(existingLog._id, {
        moodScore: args.moodScore,
        notes: args.notes,
        triggers: args.triggers,
        activities: args.activities,
      });
    } else {
      // Insert new mood log
      return await ctx.db.insert("moodLogs", {
        userId,
        moodScore: args.moodScore,
        notes: args.notes,
        triggers: args.triggers,
        activities: args.activities,
      });
    }
  },
});

// Get user's mood history
export const getMoodHistory = query({
  args: {
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const days = args.days || 30;
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

    return await ctx.db
      .query("moodLogs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.gte(q.field("_creationTime"), cutoffDate))
      .order("desc")
      .collect();
  },
});

// Calculate actual consecutive daily streak
function calculateStreak(logs: any[]) {
  if (logs.length === 0) return 0;
  
  // Create a set of date strings "YYYY-MM-DD" for days that have logs
  const loggedDays = new Set(
    logs.map((log) => {
      const d = new Date(log._creationTime);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    })
  );

  let streak = 0;
  let curr = new Date();
  
  // Check if today is logged
  const todayStr = `${curr.getFullYear()}-${curr.getMonth()}-${curr.getDate()}`;
  if (loggedDays.has(todayStr)) {
    streak++;
  } else {
    // If today is not logged, but yesterday was, we still have a streak
    curr.setDate(curr.getDate() - 1);
    const yestStr = `${curr.getFullYear()}-${curr.getMonth()}-${curr.getDate()}`;
    if (!loggedDays.has(yestStr)) {
      return 0; // neither today nor yesterday logged = 0 streak
    }
    // Restore curr to today so the loop logic handles yesterday correctly
    curr.setDate(curr.getDate() + 1);
  }

  // Count backwards
  curr.setDate(curr.getDate() - 1);
  while (true) {
    const dayStr = `${curr.getFullYear()}-${curr.getMonth()}-${curr.getDate()}`;
    if (loggedDays.has(dayStr)) {
      streak++;
      curr.setDate(curr.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
}

// Get mood statistics
export const getMoodStats = query({
  args: {
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const days = args.days || 30;
    const cutoffDate = Date.now() - (days * 24 * 60 * 60 * 1000);

    const moodLogs = await ctx.db
      .query("moodLogs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .filter((q) => q.gte(q.field("_creationTime"), cutoffDate))
      .order("desc") // important for streak calculation
      .collect();

    if (moodLogs.length === 0) {
      return {
        averageMood: 0,
        totalEntries: 0,
        streak: 0,
        highestMood: 0,
        lowestMood: 0,
        moodTrend: "stable",
      };
    }

    const scores = moodLogs.map((log) => log.moodScore);
    const averageMood = scores.reduce((sum, score) => sum + score, 0) / scores.length;
    const highestMood = Math.max(...scores);
    const lowestMood = Math.min(...scores);
    const streak = calculateStreak(moodLogs);

    // Calculate trend (comparing first half vs second half)
    const midpoint = Math.floor(moodLogs.length / 2);
    // Because it's ordered desc, the first half is the more recent half.
    const recentHalf = moodLogs.slice(0, midpoint);
    const olderHalf = moodLogs.slice(midpoint);

    let moodTrend = "stable";
    if (recentHalf.length > 0 && olderHalf.length > 0) {
      const recentAvg = recentHalf.reduce((sum, log) => sum + log.moodScore, 0) / recentHalf.length;
      const olderAvg = olderHalf.reduce((sum, log) => sum + log.moodScore, 0) / olderHalf.length;
      
      if (recentAvg > olderAvg + 0.5) moodTrend = "improving";
      else if (recentAvg < olderAvg - 0.5) moodTrend = "declining";
    }

    return {
      averageMood: Math.round(averageMood * 10) / 10,
      totalEntries: moodLogs.length,
      streak,
      highestMood,
      lowestMood,
      moodTrend,
    };
  },
});

// Create journal entry
export const createJournalEntry = mutation({
  args: {
    title: v.optional(v.string()),
    content: v.string(),
    mood: v.optional(v.number()),
    isPrivate: v.optional(v.boolean()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db.insert("journalEntries", {
      userId,
      title: args.title,
      content: args.content,
      mood: args.mood,
      isPrivate: args.isPrivate ?? true,
      tags: args.tags,
    });
  },
});

// Get user's journal entries
export const getJournalEntries = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const limit = args.limit || 20;

    return await ctx.db
      .query("journalEntries")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(limit);
  },
});
