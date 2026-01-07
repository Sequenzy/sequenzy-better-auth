import type { BetterAuthClientPlugin } from "better-auth/client";
import type { SequenzyPlugin } from "./plugin";

/**
 * Sequenzy client plugin for Better Auth.
 *
 * This client plugin provides type inference for the Sequenzy server plugin.
 * It doesn't add any additional client-side functionality since all
 * subscriber syncing happens on the server.
 *
 * @example
 * ```ts
 * import { createAuthClient } from "better-auth/client";
 * import { sequenzyClient } from "@sequenzy/better-auth/client";
 *
 * export const authClient = createAuthClient({
 *   plugins: [sequenzyClient()],
 * });
 * ```
 */
export const sequenzyClient = () => {
  return {
    id: "sequenzy",
    $InferServerPlugin: {} as SequenzyPlugin,
  } satisfies BetterAuthClientPlugin;
};
