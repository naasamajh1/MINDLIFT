import { mutation } from "./_generated/server";

export const clearAllMoodLogs = mutation({
  args: {},
  handler: async (ctx) => {
    const logs = await ctx.db.query("moodLogs").collect();
    for (const log of logs) {
      await ctx.db.delete(log._id);
    }
  },
});
