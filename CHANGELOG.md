# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
