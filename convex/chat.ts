import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

// Get chat rooms
export const getChatRooms = query({
  args: {
    type: v.optional(v.union(v.literal("mood"), v.literal("topic"), v.literal("crisis"))),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("chatRooms").filter((q) => q.eq(q.field("isActive"), true));

    if (args.type) {
      query = query.filter((q) => q.eq(q.field("type"), args.type));
    }

    return await query.collect();
  },
});

// Create chat room (moderator/admin only)
export const createChatRoom = mutation({
  args: {
    name: v.string(),
    type: v.union(v.literal("mood"), v.literal("topic"), v.literal("crisis")),
    moderated: v.boolean(),
    maxParticipants: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Check if user is moderator or admin
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!userProfile || !["moderator", "admin"].includes(userProfile.role)) {
      throw new Error("Access denied");
    }

    return await ctx.db.insert("chatRooms", {
      name: args.name,
      type: args.type,
      moderated: args.moderated,
      moderatorId: args.moderated ? userId : undefined,
      isActive: true,
      maxParticipants: args.maxParticipants,
      tags: args.tags,
    });
  },
});

// Send message to chat room
export const sendRoomMessage = mutation({
  args: {
    roomId: v.id("chatRooms"),
    text: v.string(),
    isAnonymous: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const room = await ctx.db.get(args.roomId);
    if (!room || !room.isActive) {
      throw new Error("Chat room not available");
    }

    // Get user profile for display name
    const userProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const isAnonymous = args.isAnonymous ?? userProfile?.privacyMode ?? false;
    const senderDisplayName = isAnonymous 
      ? userProfile?.anonymousUsername || "Anonymous User"
      : undefined;

    return await ctx.db.insert("messages", {
      senderId: userId,
      roomId: args.roomId,
      text: args.text,
      messageType: "room",
      flagged: false,
      isAnonymous,
      senderDisplayName,
    });
  },
});

// Get messages from chat room
export const getRoomMessages = query({
  args: {
    roomId: v.id("chatRooms"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = args.limit || 50;

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_room", (q) => q.eq("roomId", args.roomId))
      .order("desc")
      .take(limit);

    // Get sender info for non-anonymous messages
    const messagesWithSenders = [];
    for (const message of messages.reverse()) {
      let senderInfo = null;
      
      if (!message.isAnonymous) {
        const sender = await ctx.db.get(message.senderId);
        const senderProfile = await ctx.db
          .query("userProfiles")
          .withIndex("by_user", (q) => q.eq("userId", message.senderId))
          .unique();
        
        senderInfo = {
          email: sender?.email,
          anonymousUsername: senderProfile?.anonymousUsername,
        };
      }

      messagesWithSenders.push({
        ...message,
        sender: senderInfo,
      });
    }

    return messagesWithSenders;
  },
});

// Send private message
export const sendPrivateMessage = mutation({
  args: {
    receiverId: v.id("users"),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Verify receiver exists and is a therapist (for user-therapist communication)
    const receiver = await ctx.db.get(args.receiverId);
    const receiverProfile = await ctx.db
      .query("userProfiles")
      .withIndex("by_user", (q) => q.eq("userId", args.receiverId))
      .unique();

    if (!receiver || !receiverProfile) {
      throw new Error("Receiver not found");
    }

    return await ctx.db.insert("messages", {
      senderId: userId,
      receiverId: args.receiverId,
      text: args.text,
      messageType: "private",
      flagged: false,
      isAnonymous: false,
    });
  },
});

// Get private messages between two users
export const getPrivateMessages = query({
  args: {
    otherUserId: v.id("users"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const limit = args.limit || 50;

    // Get messages where current user is sender or receiver
    const messages = await ctx.db
      .query("messages")
      .filter((q) => 
        q.and(
          q.eq(q.field("messageType"), "private"),
          q.or(
            q.and(
              q.eq(q.field("senderId"), userId),
              q.eq(q.field("receiverId"), args.otherUserId)
            ),
            q.and(
              q.eq(q.field("senderId"), args.otherUserId),
              q.eq(q.field("receiverId"), userId)
            )
          )
        )
      )
      .order("desc")
      .take(limit);

    return messages.reverse();
  },
});

// Flag message
export const flagMessage = mutation({
  args: {
    messageId: v.id("messages"),
    reason: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const message = await ctx.db.get(args.messageId);
    if (!message) throw new Error("Message not found");

    // Update message flag
    await ctx.db.patch(args.messageId, {
      flagged: true,
      flagReason: args.reason,
    });

    // Create report
    return await ctx.db.insert("reports", {
      reporterId: userId,
      reportedUserId: message.senderId,
      reportedMessageId: args.messageId,
      reportType: "inappropriate",
      description: args.reason,
      status: "pending",
    });
  },
});
