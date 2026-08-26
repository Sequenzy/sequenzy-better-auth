# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.3.0] - 2026-08-26

### Fixed

- Register subscriber synchronization with Better Auth's background-task
  lifecycle so request-scoped runtimes such as Cloudflare Workers cannot drop
  the task after returning the authentication response

### Changed

- Require Better Auth 1.4.8 or newer
- Document how to connect Cloudflare Workers' `ExecutionContext.waitUntil()`
  to Better Auth's background-task handler

## [0.2.0] - 2026-01-07

### Changed

- Use the official Sequenzy SDK instead of direct API requests
- Rename the custom API endpoint option from `apiUrl` to `baseURL`
- Treat an existing subscriber response as a successful no-op

## [0.1.0] - 2025-01-07

### Added

- Initial release of `@sequenzy/better-auth`
- Server plugin (`sequenzy`) that hooks into Better Auth sign-up flows
- Client plugin (`sequenzyClient`) for TypeScript type inference
- Support for email/password registration sync
- Support for OAuth (Google, GitHub, etc.) registration sync
- Configuration options:
  - `apiKey` - Sequenzy API key (required)
  - `apiUrl` - Custom API URL
  - `listIds` - Specific lists to add subscribers to
  - `tags` - Tags to assign to new subscribers
  - `enrollInSequences` - Control automation enrollment
  - `getCustomAttributes` - Custom attribute extraction
  - `onSubscriberCreated` - Success callback
  - `onError` - Error callback
- Full TypeScript support with strongly typed options
- Non-blocking design - auth succeeds even if Sequenzy sync fails
