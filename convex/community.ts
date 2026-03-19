import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get community posts (with optional topic filter)
export const getPosts = query({
  args: {
    topic: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let posts;

    if (args.topic && args.topic !== "All Topics") {
      posts = await ctx.db
        .query("communityPosts")
        .withIndex("by_topic", (q) => q.eq("topic", args.topic!))
        .order("desc")
        .collect();
    } else {
      posts = await ctx.db
        .query("communityPosts")
        .order("desc")
        .collect();
    }

    // Enrich posts with author info
    const enrichedPosts = [];
    for (const post of posts) {
      let authorInfo = null;
      if (!post.isAnonymous) {
        const author = await ctx.db.get(post.authorId);
        const profile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user", (q) => q.eq("userId", post.authorId))
          .unique();
        authorInfo = {
          email: author?.email,
          name: author?.name,
          anonymousUsername: profile?.anonymousUsername,
        };
      }

      enrichedPosts.push({
        ...post,
        author: authorInfo,
      });
    }

    return enrichedPosts;
  },
});

// Create a community post
export const createPost = mutation({
  args: {
    topic: v.string(),
    content: v.string(),
    isAnonymous: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const user = await ctx.db.get(userId);
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const isAnonymous = args.isAnonymous ?? false;
    const displayName = isAnonymous
      ? profile?.anonymousUsername || "Anonymous"
      : user?.name || user?.email?.split("@")[0] || "User";

    return await ctx.db.insert("communityPosts", {
      authorId: userId,
      topic: args.topic,
      content: args.content,
      isAnonymous,
      displayName,
      likesCount: 0,
      likedBy: [],
      commentsCount: 0,
    });
  },
});

// Toggle like on a post
export const toggleLike = mutation({
  args: {
    postId: v.id("communityPosts"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    const alreadyLiked = post.likedBy.includes(userId);

    if (alreadyLiked) {
      // Remove like
      await ctx.db.patch(args.postId, {
        likedBy: post.likedBy.filter((id) => id !== userId),
        likesCount: Math.max(0, post.likesCount - 1),
      });
      return { liked: false };
    } else {
      // Add like
      await ctx.db.patch(args.postId, {
        likedBy: [...post.likedBy, userId],
        likesCount: post.likesCount + 1,
      });
      return { liked: true };
    }
  },
});

// Delete own post
export const deletePost = mutation({
  args: {
    postId: v.id("communityPosts"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const post = await ctx.db.get(args.postId);
    if (!post) throw new Error("Post not found");

    // Only author or admin can delete
    const profile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (post.authorId !== userId && profile?.role !== "admin" && profile?.role !== "moderator") {
      throw new Error("Not authorized to delete this post");
    }

    await ctx.db.delete(args.postId);
  },
});
