import type { BetterAuthPlugin } from "better-auth";
import { createAuthMiddleware } from "better-auth/api";
import Sequenzy from "sequenzy";

/**
 * Configuration options for the Sequenzy Better Auth plugin
 */
export interface SequenzyPluginOptions {
  /**
   * Your Sequenzy API key.
   * Get it from your Sequenzy dashboard at https://app.sequenzy.com/settings/api
   */
  apiKey: string;

  /**
   * The base URL for the Sequenzy API.
   * @default "https://api.sequenzy.com/api/v1"
   */
  baseURL?: string;

  /**
   * List IDs to add the subscriber to.
   * If not provided or empty, the subscriber will be added to all lists.
   * @example ["list_abc123", "list_def456"]
   */
  listIds?: string[];

  /**
   * Tags to assign to new subscribers.
   * @example ["better-auth", "signup"]
   */
  tags?: string[];

  /**
   * Whether to enroll subscribers in matching sequences (automations).
   * @default true
   */
  enrollInSequences?: boolean;

  /**
   * Custom function to extract additional attributes from the user.
   * These will be stored as customAttributes on the subscriber.
   */
  getCustomAttributes?: (user: {
    id: string;
    email: string;
    name?: string | null;
    image?: string | null;
  }) => Record<string, unknown>;

  /**
   * Called when a subscriber is successfully created.
   */
  onSubscriberCreated?: (data: {
    userId: string;
    email: string;
    subscriberId: string;
  }) => void | Promise<void>;

  /**
   * Called when subscriber creation fails.
   */
  onError?: (error: Error, user: { id: string; email: string }) => void;
}

interface UserData {
  id: string;
  email: string;
  name?: string | null;
  image?: string | null;
}

/**
 * Create a Sequenzy client instance
 */
function createSequenzyClient(options: SequenzyPluginOptions): Sequenzy {
  return new Sequenzy({
    apiKey: options.apiKey,
    ...(options.baseURL && { baseURL: options.baseURL }),
  });
}

/**
 * Add a subscriber to Sequenzy via the SDK
 */
async function addToSequenzy(
  client: Sequenzy,
  options: SequenzyPluginOptions,
  user: UserData
): Promise<{ success: boolean; subscriberId?: string }> {
  // Parse name into first/last
  const nameParts = user.name?.split(" ") ?? [];
  const firstName = nameParts[0];
  const lastName =
    nameParts.length > 1 ? nameParts.slice(1).join(" ") : undefined;

  // Build request params
  const params: Sequenzy.SubscriberCreateParams & {
    enrollInSequences?: boolean;
    lists?: string[];
  } = {
    email: user.email,
    enrollInSequences: options.enrollInSequences ?? true,
  };

  if (firstName) params.firstName = firstName;
  if (lastName) params.lastName = lastName;
  if (options.tags && options.tags.length > 0) params.tags = options.tags;
  if (options.listIds && options.listIds.length > 0) {
    params.lists = options.listIds;
  }

  // Get custom attributes if function provided
  if (options.getCustomAttributes) {
    const customAttrs = options.getCustomAttributes(user);
    if (customAttrs && Object.keys(customAttrs).length > 0) {
      params.customAttributes = customAttrs;
    }
  }

  const response = await client.subscribers.create(params);

  return {
    success: response.success ?? false,
    subscriberId: response.subscriber?.id,
  };
}

/**
 * Handle syncing a user to Sequenzy
 */
async function syncUserToSequenzy(
  client: Sequenzy,
  options: SequenzyPluginOptions,
  user: UserData
): Promise<void> {
  try {
    const result = await addToSequenzy(client, options, user);

    if (result.success && result.subscriberId && options.onSubscriberCreated) {
      await options.onSubscriberCreated({
        userId: user.id,
        email: user.email,
        subscriberId: result.subscriberId,
      });
    }
  } catch (error) {
    // Handle 409 Conflict - subscriber already exists (not an error)
    if (error instanceof Sequenzy.ConflictError) {
      return;
    }

    if (options.onError) {
      options.onError(
        error instanceof Error ? error : new Error(String(error)),
        { id: user.id, email: user.email }
      );
    }
    // Don't throw - email marketing failure shouldn't block auth
  }
}

/**
 * Sequenzy plugin for Better Auth.
 *
 * Automatically syncs new users to your Sequenzy account as subscribers,
 * enabling you to send welcome emails, onboarding sequences, and more.
 *
 * @example
 * ```ts
 * import { betterAuth } from "better-auth";
 * import { sequenzy } from "@sequenzy/better-auth";
 *
 * export const auth = betterAuth({
 *   plugins: [
 *     sequenzy({
 *       apiKey: process.env.SEQUENZY_API_KEY,
 *       listIds: ["list_welcome"], // Optional: specific lists
 *       tags: ["signup", "better-auth"],
 *     }),
 *   ],
 * });
 * ```
 */
export const sequenzy = (options: SequenzyPluginOptions) => {
  // Create the Sequenzy client once for reuse
  const client = createSequenzyClient(options);

  return {
    id: "sequenzy",
    hooks: {
      after: [
        {
          // Hook into sign-up (email/password and OAuth)
          matcher: (context) => {
            const path = context.path ?? "";
            return (
              path === "/sign-up/email" || path.startsWith("/callback/")
            );
          },
          handler: createAuthMiddleware(async (ctx) => {
            // Access the newly created session from context
            const newSession = ctx.context.newSession as
              | {
                  user: {
                    id: string;
                    email: string;
                    name?: string | null;
                    image?: string | null;
                  };
                }
              | undefined;

            if (!newSession?.user?.email) {
              return;
            }

            const user = newSession.user;

            // Defer the sync when the host provides a background-task handler;
            // otherwise await it so request-scoped runtimes cannot drop it.
            await ctx.context.runInBackgroundOrAwait(
              syncUserToSequenzy(client, options, user)
            );
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
};

export type SequenzyPlugin = ReturnType<typeof sequenzy>;
