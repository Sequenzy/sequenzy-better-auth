/**
 * @sequenzy/better-auth
 *
 * Better Auth plugin for Sequenzy - automatically sync your users
 * with your email marketing platform.
 *
 * @example Server Setup
 * ```ts
 * import { betterAuth } from "better-auth";
 * import { sequenzy } from "@sequenzy/better-auth";
 *
 * export const auth = betterAuth({
 *   plugins: [
 *     sequenzy({
 *       apiKey: process.env.SEQUENZY_API_KEY,
 *       // Optional: add to specific lists (default: all lists)
 *       listIds: ["list_welcome_sequence"],
 *       // Optional: tag new signups
 *       tags: ["signup", "better-auth"],
 *       // Optional: enroll in automations (default: true)
 *       enrollInSequences: true,
 *     }),
 *   ],
 * });
 * ```
 *
 * @example Client Setup
 * ```ts
 * import { createAuthClient } from "better-auth/client";
 * import { sequenzyClient } from "@sequenzy/better-auth/client";
 *
 * export const authClient = createAuthClient({
 *   plugins: [sequenzyClient()],
 * });
 * ```
 */

export { sequenzy, type SequenzyPluginOptions, type SequenzyPlugin } from "./plugin";
