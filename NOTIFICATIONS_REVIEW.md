# NOTIFICATIONS_REVIEW — Code Review

> All inline comments are grep-able with `NOTIFICATION_REVIEW`.
>
> ```bash
> grep -rn "NOTIFICATION_REVIEW" --include="*.ts" --include="*.yml" --include="*.prisma" .
> ```

---

## Summary

| Severity | Count |
|----------|-------|
| Urgent   | 2     |
| High     | 10    |
| Medium   | 13    |
| Low      | 6     |
| **Total**| **31**|

---

## Urgent

### 1. CORS allows any origin with credentials

**File:** `backend/src/app.ts`
**Category:** Security

`origin: true` reflects the request's `Origin` header back in `Access-Control-Allow-Origin`, while `credentials: true` tells the browser to send cookies/auth headers. Together, this lets any website make authenticated requests to the API on behalf of the user's browser session.

**Fix:** Replace with an explicit allowlist sourced from environment configuration:

```ts
app.use(cors({
  origin: [envs.frontendUrl], // e.g. 'http://localhost:3002'
  credentials: true,
}));
```

---

### 2. Auth middleware creates a separate PrismaClient instance

**File:** `backend/src/middleware/auth.middleware.ts`
**Category:** Performance / Resource Leak

The middleware does `new PrismaClient()` instead of importing the shared singleton from `$prisma/client`. Every `PrismaClient` instance opens its own connection pool (default 5 connections). This doubles the database connections consumed, and the middleware fires on **every** authenticated request.

**Fix:** Replace with `import { prisma } from '$prisma/client';`.

---

## High

### 3. Missing `.bind()` on NotificationsController route handlers — runtime crash

**File:** `backend/src/routes/notifications.router.ts`
**Category:** Bug

Controller methods are passed as bare references (`controller.getForUser`) instead of bound references (`controller.getForUser.bind(controller)`). When Express invokes them, `this` is `undefined`. The `getForUser` method accesses `this.notificationQueries`, which will throw a `TypeError` at runtime.

Compare with `users.router.ts`, which correctly uses `.bind(controller)`.

**Fix:** Add `.bind(controller)` to all three route registrations.

---

### 4. UserCreatedEventHandler crashes when instantiated by EventsEmitter

**Files:** `backend/src/events/events.emitter.ts`, `backend/src/events/handlers/user/user-created.handler.ts`
**Category:** Bug

The emitter instantiates handlers with `new HandlerClass()` (no arguments), but `UserCreatedEventHandler`'s constructor requires a `params` object. This throws:

```
TypeError: Cannot read properties of undefined (reading 'userOnboardingWorkflow')
```

**Fix:** Make the constructor parameter optional: `constructor(params: UserCreatedEventHandlerParams = {})`.

---

### 5. Event/handler file discovery fails in production builds

**File:** `backend/src/events/discovery.service.ts`
**Category:** Bug

The scanner matches files ending in `.handler.ts` and `.event.ts`. After the TypeScript build (`tsc` / `swc`), compiled files in `dist/` have `.js` extensions. Zero events and zero handlers will be discovered in production.

**Fix:** Match both extensions:

```ts
file.match(/\.handler\.(ts|js)$/) && file !== 'base.handler.ts' && file !== 'base.handler.js'
```

---

### 6. N+1 query in `getNotificationsWithDetailsForUser` *(DEPRECATED class)*

**File:** `backend/src/queries/notification.queries.ts`
**Category:** Performance

Fetches all notifications, then issues a separate `findUnique` for each notification's user inside a loop. For a user with 50 notifications, this fires **51 queries**. This lives in the DEPRECATED `NotificationQueries` class — the pattern is dangerous enough that it should be fixed immediately or the method removed outright. It must not survive into any replacement service.

**Fix:** Use Prisma's relation loading:

```ts
return prisma.notification.findMany({
  where: { userId },
  include: { user: true },
});
```

---

### 7. Validated data is discarded — raw request body passed to repository

**File:** `backend/src/services/user.service.ts`
**Category:** Bug / Security

Both `create` and `update` call `createUserSchema.safeParse(data)` / `updateUserSchema.safeParse(data)`, but then forward the original `data` object to the repository instead of `validatedData.data`. Zod's `safeParse` strips unknown fields and coerces types — by skipping the parsed output, extra or malformed fields bypass validation entirely.

**Fix:** Replace `data` with `validatedData.data` when calling repository methods.

---

### 8. User deletion fails with FK constraint violation

**File:** `backend/prisma/schema.prisma`
**Category:** Bug

The `Notification` model's `user` relation has no `onDelete` behavior. Deleting a user who has notifications throws a Prisma foreign-key constraint error. The same applies to `NotificationDigest`.

**Fix:** Add cascade delete:

```prisma
user User @relation(fields: [userId], references: [id], onDelete: Cascade)
```

---

### 9. No authorization on user CRUD operations

**File:** `backend/src/routes/users.router.ts`
**Category:** Security

Any authenticated user can create, update, or delete **any** other user. There is no ownership check or role-based access control.

**Fix:** Add authorization middleware that restricts write operations to the user's own record, or introduce an admin role system.

---

### 10. No rate limiting on any API route

**File:** `backend/src/app.ts`
**Category:** Security

No rate-limiting middleware is applied. All API routes are unprotected against brute-force attacks, credential stuffing, and denial-of-service abuse.

**Fix:** Add `express-rate-limit` with appropriate per-endpoint thresholds.

---

### 11. Frontend auth header enables trivial user impersonation

**File:** `frontend/src/utils/fetch.ts`
**Category:** Security

The authenticated user ID is read from a client-side environment variable (`VITE_CURRENT_USER_ID`) and sent as a plain `X-Auth-User-Id` header on every request. Any user can impersonate any other user by simply changing this value. The backend trusts this header unconditionally.

**Fix:** Replace with a proper auth token flow (JWT, session cookie, OAuth) where the user identity is cryptographically verified server-side.

---

### 12. Docker Compose hardcoded credentials

**File:** `backend/dev/docker-compose.yml`
**Category:** Security

Postgres credentials (`postgres/postgres`, `temporal/temporal`) are hardcoded directly in the compose file. These are committed to version control and could be accidentally reused in staging/production environments.

**Fix:** Source credentials from a `.env` file referenced via `env_file:` in the compose config.

---

## Medium

### 13. Cron endpoint lacks dedicated authorization

**File:** `backend/src/routes/cron.router.ts`
**Category:** Security

The daily-digest endpoint is behind the shared auth middleware, meaning any authenticated user can trigger digest generation. Internal/scheduled endpoints should be protected with a separate mechanism (API key, internal-only network, etc.).

---

### 14. No input validation on notification creation *(DEPRECATED controller)*

**File:** `backend/src/controllers/notifications/index.ts`
**Category:** Security

`req.body.message` and `req.body.type` are passed directly to Prisma with no validation. Missing fields, overlong strings, or invalid types are accepted without error. This is inside the DEPRECATED `NotificationsController`, but since it still serves live traffic, the validation gap is an active risk.

**Fix:** Add Zod schema validation consistent with the pattern in `UserService`.

---

### 15. Notifications query returns unbounded results *(DEPRECATED class)*

**File:** `backend/src/queries/notification.queries.ts`
**Category:** Scalability

`getNotificationsForUser` returns all notifications without limit, offset, or cursor-based pagination. Results also have no ordering, so the display order is nondeterministic. The class is marked DEPRECATED but still actively used by the controller — these issues should be addressed in the replacement service layer.

---

### 16. Users query returns unbounded results

**File:** `backend/src/controllers/users/index.ts`
**Category:** Scalability

`getAll` returns every user in the database with no pagination support.

---

### 17. `getUnreadCountForUsers` — wrong type and empty body *(DEPRECATED class)*

**File:** `backend/src/queries/notification.queries.ts`
**Category:** Bug

The `userIds` parameter is typed `string` (singular) but the method name and TODO imply `string[]`. The body is empty, so callers receive `undefined`. Given the DEPRECATED status, this stub should either be implemented in the replacement service layer or removed entirely.

---

### 18. Mixed architectural patterns in NotificationsController *(DEPRECATED controller)*

**File:** `backend/src/controllers/notifications/index.ts`
**Category:** Architecture

The controller mixes direct `prisma` calls (`create`, `getUnreadCount`) with query-class usage (`getForUser`), breaking the layered architecture established by the users module. The class itself carries a DEPRECATED comment acknowledging that direct Prisma calls should be replaced with services, but no migration has been completed — the deprecated code is still the active code path.

---

### 19. Frontend response types don't match backend

**File:** `frontend/src/api/users/types.ts`
**Category:** Bug

The backend returns wrapped objects (`{ users: [...] }`, `{ user: {...} }`), but the frontend types expect unwrapped arrays/objects. API calls will silently return `undefined` properties.

---

### 20. Event ID generation uses `Math.random()`

**File:** `backend/src/events/base.event.ts`
**Category:** Reliability

`Math.random()` is not cryptographically secure and can produce collisions under load. The `uuid` package is already a project dependency — use `v4()` for idempotency-safe event IDs.

---

### 21. TemporalConnector constructor has async race condition

**File:** `backend/src/temporal/client/connector.ts`
**Category:** Bug

The constructor calls `this.connect()` which is async, but constructors cannot be async. The connection promise is fire-and-forget. If `getClient()` is called before the connection resolves, a redundant second connection attempt is triggered.

---

### 22. Notification model missing `updatedAt` field

**File:** `backend/prisma/schema.prisma`
**Category:** Schema / Data Integrity

The `Notification` table has no `updatedAt` column, but `NotificationEntity` (via `BaseEntity`) expects one. When constructing entities, `dayjs(undefined).toDate()` silently returns the current date — producing incorrect metadata.

---

### 23. Auth middleware leaks valid user IDs

**File:** `backend/src/middleware/auth.middleware.ts`
**Category:** Security

When a user ID is not found, the response includes the specific ID in the message: `User with ID ${userId} not found`. This enables user-ID enumeration. Return a generic 401 instead.

---

### 24. Error handler logs stack traces unconditionally

**File:** `backend/src/middleware/error-handler.ts`
**Category:** Security

`console.error` always logs the full stack trace. In production, this should be sent to a structured logging service with appropriate redaction, not stdout.

---

### 25. Notification `type` is an unvalidated free-form string

**File:** `backend/prisma/schema.prisma`
**Category:** Data Integrity

The `type` field accepts any string. The valid values (`user_created`, `user_updated`, etc.) are only documented in the seed file. Use a Prisma `enum` or application-level validation to enforce allowed values.

---

## Low

### 26. Redundant `@@index([email])` on User model

**File:** `backend/prisma/schema.prisma`
**Category:** Performance

The `email` field already has `@unique`, which creates a unique index. The additional `@@index([email])` is redundant and wastes storage/write throughput.

---

### 27. Full lodash imported for a single utility

**File:** `backend/src/entities/user.entity.ts`
**Category:** Performance

`import _ from 'lodash'` pulls the entire library for a single `compact` call. Replace with native JS: `[this.firstName, this.lastName].filter(Boolean).join(' ')`.

---

### 28. `NotificationModel` is unused dead code

**File:** `backend/src/models/notification.model.ts`
**Category:** Code Quality

Not imported or referenced anywhere. `NotificationService` already provides equivalent functionality. Remove to reduce confusion.

---

### 29. Shutdown handler doesn't disconnect Prisma or Temporal worker

**File:** `backend/src/index.ts`
**Category:** Resource Leak

The `shutdown` function does not call `prisma.$disconnect()`. Additionally, the `temporalWorker` variable is never assigned (the `runWorker()` return value is discarded), so `temporalWorker.shutdown()` will never execute.

---

### 30. Frontend sends redundant `Referrer` header

**File:** `frontend/src/utils/fetch.ts`
**Category:** Code Quality

A custom `Referrer` header is manually set on every request, but browsers already send the standard `Referer` header. The custom header uses a non-standard spelling and unnecessarily leaks the current page URL to the API.

---

### 31. No `.env.example` files in the repository

**Category:** DX

The README references `.env.example` files for both backend and frontend, but none exist. New developers have no template for required environment variables.

---

## Observations (non-issues, noted for awareness)

- **Authentication model**: Header-based auth via `X-Auth-User-Id` is intentional for the demo/hiring task. The impersonation risk is tracked as High issue #11.
- **Temporal workflow sleep**: The `sendFollowUpEmail` activity sleeps for 30 seconds (demo) while the comment says "24 hours". Intentional for dev, but the documentation is misleading.
- **Frontend test coverage**: No test files exist for the frontend; backend tests are mostly TODO stubs.
- **CI/CD**: No pipeline configuration exists (`.github/workflows/`, etc.).
