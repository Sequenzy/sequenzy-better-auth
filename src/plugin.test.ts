import { expect, test } from "bun:test";
import { sequenzy } from "./plugin";

test("registers subscriber sync with Better Auth's task lifecycle", async () => {
  let taskRegistered = false;
  let taskSettled = false;
  let syncErrorHandled = false;

  const plugin = sequenzy({
    apiKey: "test-key",
    baseURL: "http://127.0.0.1:1",
    onError: () => {
      syncErrorHandled = true;
    },
  });
  const handler = plugin.hooks.after[0]?.handler;

  expect(handler).toBeDefined();

  await handler?.({
    path: "/sign-up/email",
    method: "POST",
    headers: new Headers(),
    query: {},
    body: {},
    context: {
      newSession: {
        user: {
          id: "user_123",
          email: "user@example.com",
        },
      },
      runInBackgroundOrAwait: async (task: Promise<unknown>) => {
        taskRegistered = true;
        await task;
        taskSettled = true;
      },
    },
  } as unknown as Parameters<NonNullable<typeof handler>>[0]);

  expect(taskRegistered).toBe(true);
  expect(taskSettled).toBe(true);
  expect(syncErrorHandled).toBe(true);
});