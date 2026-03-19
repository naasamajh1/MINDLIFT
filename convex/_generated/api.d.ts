/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as adminUsers from "../adminUsers.js";
import type * as ai from "../ai.js";
import type * as auth from "../auth.js";
import type * as chat from "../chat.js";
import type * as clearData from "../clearData.js";
import type * as community from "../community.js";
import type * as crisis from "../crisis.js";
import type * as http from "../http.js";
import type * as mood from "../mood.js";
import type * as router from "../router.js";
import type * as seedData from "../seedData.js";
import type * as sessions from "../sessions.js";
import type * as therapists from "../therapists.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  adminUsers: typeof adminUsers;
  ai: typeof ai;
  auth: typeof auth;
  chat: typeof chat;
  clearData: typeof clearData;
  community: typeof community;
  crisis: typeof crisis;
  http: typeof http;
  mood: typeof mood;
  router: typeof router;
  seedData: typeof seedData;
  sessions: typeof sessions;
  therapists: typeof therapists;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
