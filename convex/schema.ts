import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  // User profiles with role-based access
  userProfiles: defineTable({
    userId: v.id("users"),
    role: v.union(v.literal("user"), v.literal("therapist"), v.literal("moderator"), v.literal("admin")),
    anonymousUsername: v.optional(v.string()),
    privacyMode: v.boolean(),
    moodBaseline: v.optional(v.number()),
    goals: v.optional(v.array(v.string())),
    triggers: v.optional(v.array(v.string())),
    supportPreferences: v.optional(v.array(v.string())),
    subscriptionPlan: v.optional(v.union(v.literal("free"), v.literal("premium"), v.literal("pro"))),
    isActive: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_role", ["role"]),

  // Therapist-specific profiles
  therapistProfiles: defineTable({
    therapistId: v.id("users"),
    licenseNumber: v.string(),
    verificationStatus: v.union(v.literal("pending"), v.literal("approved"), v.literal("rejected")),
    specialties: v.array(v.string()),
    languages: v.array(v.string()),
    sessionPrice: v.number(),
    bio: v.string(),
    rating: v.optional(v.number()),
    totalSessions: v.optional(v.number()),
    availabilityCalendar: v.optional(v.object({
      monday: v.array(v.string()),
      tuesday: v.array(v.string()),
      wednesday: v.array(v.string()),
      thursday: v.array(v.string()),
      friday: v.array(v.string()),
      saturday: v.array(v.string()),
      sunday: v.array(v.string()),
    })),
    therapistPlan: v.optional(v.union(v.literal("basic"), v.literal("featured"))),
  }).index("by_therapist", ["therapistId"])
    .index("by_verification", ["verificationStatus"])
    .index("by_specialties", ["specialties"]),

  // Therapy sessions
  sessions: defineTable({
    userId: v.id("users"),
    therapistId: v.id("users"),
    datetime: v.number(),
    duration: v.number(),
    status: v.union(v.literal("scheduled"), v.literal("completed"), v.literal("cancelled"), v.literal("no_show")),
    notesPrivate: v.optional(v.string()),
    notesShared: v.optional(v.string()),
    riskLevel: v.optional(v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("crisis"))),
    sessionType: v.union(v.literal("video"), v.literal("chat"), v.literal("phone")),
    price: v.number(),
  }).index("by_user", ["userId"])
    .index("by_therapist", ["therapistId"])
    .index("by_datetime", ["datetime"])
    .index("by_status", ["status"]),

  // Chat rooms for peer support
  chatRooms: defineTable({
    name: v.string(),
    type: v.union(v.literal("mood"), v.literal("topic"), v.literal("crisis")),
    moderated: v.boolean(),
    moderatorId: v.optional(v.id("users")),
    isActive: v.boolean(),
    maxParticipants: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  }).index("by_type", ["type"])
    .index("by_moderated", ["moderated"]),

  // Messages for chat rooms and private conversations
  messages: defineTable({
    senderId: v.id("users"),
    receiverId: v.optional(v.id("users")),
    roomId: v.optional(v.id("chatRooms")),
    text: v.string(),
    messageType: v.union(v.literal("room"), v.literal("private"), v.literal("ai")),
    flagged: v.boolean(),
    flagReason: v.optional(v.string()),
    isAnonymous: v.boolean(),
    senderDisplayName: v.optional(v.string()),
  }).index("by_room", ["roomId"])
    .index("by_sender", ["senderId"])
    .index("by_receiver", ["receiverId"])
    .index("by_flagged", ["flagged"]),

  // Mood tracking
  moodLogs: defineTable({
    userId: v.id("users"),
    moodScore: v.number(), // 1-10 scale
    notes: v.optional(v.string()),
    triggers: v.optional(v.array(v.string())),
    activities: v.optional(v.array(v.string())),
  }).index("by_user", ["userId"]),

  // Journal entries
  journalEntries: defineTable({
    userId: v.id("users"),
    title: v.optional(v.string()),
    content: v.string(),
    mood: v.optional(v.number()),
    isPrivate: v.boolean(),
    tags: v.optional(v.array(v.string())),
  }).index("by_user", ["userId"]),

  // Booking requests
  bookings: defineTable({
    userId: v.id("users"),
    therapistId: v.id("users"),
    requestedDatetime: v.number(),
    duration: v.number(),
    sessionType: v.union(v.literal("video"), v.literal("chat"), v.literal("phone")),
    status: v.union(v.literal("pending"), v.literal("accepted"), v.literal("declined"), v.literal("cancelled")),
    userNotes: v.optional(v.string()),
    therapistResponse: v.optional(v.string()),
    price: v.number(),
  }).index("by_user", ["userId"])
    .index("by_therapist", ["therapistId"])
    .index("by_status", ["status"]),

  // Crisis alerts
  crisisAlerts: defineTable({
    userId: v.id("users"),
    alertType: v.union(v.literal("self_harm"), v.literal("suicide"), v.literal("emergency")),
    description: v.optional(v.string()),
    status: v.union(v.literal("active"), v.literal("resolved"), v.literal("escalated")),
    assignedTherapistId: v.optional(v.id("users")),
    moderatorId: v.optional(v.id("users")),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("critical")),
    resolved: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_status", ["status"])
    .index("by_severity", ["severity"])
    .index("by_assigned_therapist", ["assignedTherapistId"]),

  // Reports and flags
  reports: defineTable({
    reporterId: v.id("users"),
    reportedUserId: v.optional(v.id("users")),
    reportedMessageId: v.optional(v.id("messages")),
    reportType: v.union(v.literal("harassment"), v.literal("inappropriate"), v.literal("spam"), v.literal("crisis")),
    description: v.string(),
    status: v.union(v.literal("pending"), v.literal("reviewed"), v.literal("resolved")),
    moderatorId: v.optional(v.id("users")),
    action: v.optional(v.string()),
  }).index("by_reporter", ["reporterId"])
    .index("by_reported_user", ["reportedUserId"])
    .index("by_status", ["status"]),

  // AI chat conversations
  aiChats: defineTable({
    userId: v.id("users"),
    sessionId: v.string(),
    messages: v.array(v.object({
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
      timestamp: v.number(),
    })),
    isActive: v.boolean(),
  }).index("by_user", ["userId"])
    .index("by_session", ["sessionId"]),

  // Community posts
  communityPosts: defineTable({
    authorId: v.id("users"),
    topic: v.string(),
    content: v.string(),
    isAnonymous: v.boolean(),
    displayName: v.optional(v.string()),
    likesCount: v.number(),
    likedBy: v.array(v.id("users")),
    commentsCount: v.number(),
  }).index("by_author", ["authorId"])
    .index("by_topic", ["topic"]),

  // Therapist availability slots
  availabilitySlots: defineTable({
    therapistId: v.id("users"),
    startTime: v.number(),
    endTime: v.number(),
    isBooked: v.boolean(),
    sessionId: v.optional(v.id("sessions")),
    dayOfWeek: v.number(), // 0-6 (Sunday-Saturday)
  }).index("by_therapist", ["therapistId"])
    .index("by_therapist_and_time", ["therapistId", "startTime"])
    .index("by_available", ["therapistId", "isBooked"]),

  // Subscriptions
  subscriptions: defineTable({
    userId: v.id("users"),
    plan: v.union(v.literal("free"), v.literal("premium"), v.literal("pro")),
    status: v.union(v.literal("active"), v.literal("cancelled"), v.literal("expired")),
    startDate: v.number(),
    endDate: v.optional(v.number()),
    price: v.number(),
  }).index("by_user", ["userId"])
    .index("by_status", ["status"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
