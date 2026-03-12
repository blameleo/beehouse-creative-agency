# Backend Architecture

The backend should be one deployable API service plus one worker service.

## Runtime Split

- `apps/api`: HTTP API, auth, authorization, validation, business logic
- `apps/worker`: async processing, email delivery, media processing, notification fan-out, search indexing
- `packages/database`: Prisma schema, migrations, seed data
- `packages/contracts`: shared request and response schemas used by `web` and `api`

## NestJS Module Layout

```text
apps/api/src/
  main.ts
  app.module.ts
  config/
    env.ts
    validation.ts
  common/
    decorators/
      current-user.decorator.ts
      organization-member.decorator.ts
    guards/
      auth.guard.ts
      organization-role.guard.ts
    interceptors/
      audit-log.interceptor.ts
      request-id.interceptor.ts
    filters/
      http-exception.filter.ts
    pipes/
      zod-validation.pipe.ts
    types/
  prisma/
    prisma.module.ts
    prisma.service.ts
  modules/
    auth/
      auth.module.ts
      auth.controller.ts
      auth.service.ts
      auth.repository.ts
      dto/
      strategies/
      guards/
    users/
      users.module.ts
      users.controller.ts
      users.service.ts
      users.repository.ts
    organizations/
      organizations.module.ts
      organizations.controller.ts
      organizations.service.ts
      organizations.repository.ts
      policies/
    company-profiles/
      company-profiles.module.ts
      company-profiles.controller.ts
      company-profiles.service.ts
      company-profiles.repository.ts
    talent-profiles/
      talent-profiles.module.ts
      talent-profiles.controller.ts
      talent-profiles.service.ts
      talent-profiles.repository.ts
    media/
      media.module.ts
      media.controller.ts
      media.service.ts
      media.repository.ts
      storage/
    jobs/
      jobs.module.ts
      jobs.controller.ts
      jobs.service.ts
      jobs.repository.ts
      policies/
    applications/
      applications.module.ts
      applications.controller.ts
      applications.service.ts
      applications.repository.ts
      policies/
    messaging/
      messaging.module.ts
      messaging.controller.ts
      messaging.service.ts
      messaging.repository.ts
    notifications/
      notifications.module.ts
      notifications.controller.ts
      notifications.service.ts
      notifications.repository.ts
    admin/
      admin.module.ts
      admin.controller.ts
      admin.service.ts
      admin.repository.ts
```

## Dependency Rules

- Controllers depend on services only.
- Services depend on repositories, policy classes, and queue publishers.
- Repositories own Prisma queries and transaction boundaries.
- Cross-module access goes through exported services, never by importing another module's repository.
- `common/` contains framework glue only, not business logic.
- Anything that changes application state must pass through the API, even if a worker initiated the action.

## Module Responsibilities

### `auth`

- Register talent or company-first users
- Login, logout, refresh session
- Password reset and email verification
- Session issuance and invalidation

### `users`

- Fetch current user context
- Account settings
- User status changes and deactivation

### `organizations`

- Create organization workspaces
- Invite members
- Accept invitations
- Manage member roles

### `company-profiles`

- Public company profile
- Verification metadata
- Branding assets such as logos

### `talent-profiles`

- Talent profile CRUD
- Skills, availability, rates, measurements, social links
- Portfolio item ordering and visibility

### `media`

- Presigned upload URLs
- Upload finalization
- Media ownership checks
- Thumbnail and derivative job dispatch

### `jobs`

- Draft, publish, close, archive jobs
- Public listing and filtering
- Screening question management

### `applications`

- Submit applications
- Read recruiter pipeline
- Stage transitions with audit events
- Applicant history and duplicate-application protection

### `messaging`

- Conversation creation per application
- Participant membership
- Message persistence and retrieval

### `notifications`

- In-app notification feed
- Queue email events
- Mark notification read state

### `admin`

- Moderation queues
- Account and organization flags
- Audit log search
- Manual support actions

## Request Flow

1. Controller receives request and validates payload with schemas from `packages/contracts`.
2. Auth guard resolves the user and organization context.
3. Policy guard verifies role-based access.
4. Service executes business rules.
5. Repository persists changes in PostgreSQL.
6. Service enqueues side effects to Redis and BullMQ.
7. Interceptor writes audit metadata for sensitive mutations.

## Worker Layout

```text
apps/worker/src/
  main.ts
  config/
  queues/
    email.queue.ts
    media.queue.ts
    notification.queue.ts
    search.queue.ts
  processors/
    email.processor.ts
    media.processor.ts
    notification.processor.ts
    search.processor.ts
  services/
    mailer.service.ts
    image-processor.service.ts
    search-index.service.ts
```

## First Queue Jobs

- `email.send-invitation`
- `email.application-submitted`
- `email.application-stage-changed`
- `media.generate-derivatives`
- `media.run-safety-check`
- `notifications.create-in-app`
- `search.index-job`
- `search.remove-job`

## API Ownership

- Only `apps/api` and `apps/worker` can import `packages/database`.
- `apps/web` must use HTTP clients generated from `packages/contracts`.
- Keep auth cookies or tokens backend-issued and backend-validated.
