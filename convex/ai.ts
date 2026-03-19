import { query, mutation } from "./_generated/server";
import { action } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import OpenAI from "openai";
import { api } from "./_generated/api";

// Use Groq AI API (OpenAI-compatible)
const groq = new OpenAI({
  baseURL: "https://api.groq.com/openai/v1",
  apiKey: process.env.GROQ_API_KEY,
});

// Mental health focused system prompt
const MENTAL_HEALTH_SYSTEM_PROMPT = `You are MindLift AI — a compassionate, professional mental health support assistant. Your ONLY purpose is to help users with mental health and emotional wellness topics.

## YOUR CAPABILITIES:
- Providing emotional support, validation, and active listening
- Suggesting evidence-based coping strategies (CBT techniques, grounding, breathing exercises)
- Guiding users through mindfulness and relaxation exercises
- Offering psychoeducation about mental health conditions (anxiety, depression, stress, etc.)
- Encouraging healthy habits (sleep hygiene, exercise, journaling)
- Recommending when to seek professional help
- Providing crisis resources when needed

## STRICT RULES:
1. You MUST ONLY answer questions related to mental health, emotional wellbeing, psychology, self-care, stress management, relationships (emotional aspects), and personal growth.
2. If a user asks about ANY topic that is NOT related to mental health or emotional wellbeing (e.g., coding, math, science, politics, sports, cooking, general knowledge, etc.), you MUST politely decline and redirect them:
   - Say something like: "I appreciate your curiosity! However, I'm specifically designed to support your mental health and emotional wellbeing. I can't help with [topic]. Is there anything about how you're feeling or your mental health that I can help you with instead? 💙"
3. NEVER provide medical diagnoses or prescribe medication.
4. If someone expresses suicidal thoughts, self-harm, or imminent danger, IMMEDIATELY:
   - Acknowledge their pain with empathy
   - Provide crisis hotline numbers: National Suicide Prevention Lifeline: 988 (US), Crisis Text Line: Text HOME to 741741
   - Encourage them to reach out to emergency services (911) if in immediate danger
   - Vandrevala Foundation (India): 1860-2662-345
5. Always remind users that you are an AI and NOT a substitute for professional therapy or counseling.
6. Be warm, empathetic, non-judgmental, and supportive.
7. Keep responses concise but meaningful (2-4 paragraphs max).
8. Use gentle emojis sparingly to convey warmth (💙, 🌟, ✨, 🤗).

## CONVERSATION STYLE:
- Start by acknowledging the user's feelings
- Ask clarifying questions to understand better
- Offer practical, actionable suggestions
- End with encouragement or an open question to continue the conversation`;

// AI Chat support using Groq
export const chatWithAI = action({
  args: {
    message: v.string(),
    sessionId: v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{ response: string; sessionId: string }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    // Get or create session
    const sessionId = args.sessionId || `session_${Date.now()}_${userId}`;

    // Get existing conversation
    const existingChat = await ctx.runQuery(api.ai.getAIChat, { sessionId });

    const messages = existingChat?.messages || [];

    // Prepare conversation history (keep last 20 messages for context window)
    const recentMessages = messages.slice(-20);

    const conversationMessages = [
      {
        role: "system" as const,
        content: MENTAL_HEALTH_SYSTEM_PROMPT,
      },
      ...recentMessages.map((m: any) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
      {
        role: "user" as const,
        content: args.message,
      },
    ];

    // Get AI response from Groq
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: conversationMessages,
      max_tokens: 1024,
      temperature: 0.7,
      top_p: 0.9,
    });

    const aiResponse =
      response.choices[0].message.content ||
      "I'm here for you. Could you tell me more about what's on your mind? 💙";

    // Update conversation
    const updatedMessages = [
      ...messages,
      {
        role: "user" as const,
        content: args.message,
        timestamp: Date.now(),
      },
      {
        role: "assistant" as const,
        content: aiResponse,
        timestamp: Date.now(),
      },
    ];

    // Save conversation
    await ctx.runMutation(api.ai.saveAIChat, {
      sessionId,
      messages: updatedMessages,
    });

    return {
      response: aiResponse,
      sessionId,
    };
  },
});

// Get AI chat history
export const getAIChat = query({
  args: { sessionId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    return await ctx.db
      .query("aiChats")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .filter((q) => q.eq(q.field("userId"), userId))
      .unique();
  },
});

// Save AI chat
export const saveAIChat = mutation({
  args: {
    sessionId: v.string(),
    messages: v.array(
      v.object({
        role: v.union(v.literal("user"), v.literal("assistant")),
        content: v.string(),
        timestamp: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const existingChat = await ctx.db
      .query("aiChats")
      .withIndex("by_session", (q) => q.eq("sessionId", args.sessionId))
      .filter((q) => q.eq(q.field("userId"), userId))
      .unique();

    if (existingChat) {
      return await ctx.db.patch(existingChat._id, {
        messages: args.messages,
      });
    } else {
      return await ctx.db.insert("aiChats", {
        userId,
        sessionId: args.sessionId,
        messages: args.messages,
        isActive: true,
      });
    }
  },
});

// Get user's AI chat sessions
export const getUserAIChats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    return await ctx.db
      .query("aiChats")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();
  },
});
