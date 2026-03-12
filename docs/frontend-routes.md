# Frontend Route Map

The frontend should be a single `Next.js` application that consumes the API at `api.yourdomain.com`.

## Route Tree

```text
apps/web/src/app/
  (marketing)/
    page.tsx                              -> landing page
    about/page.tsx                        -> platform overview
    for-talent/page.tsx                   -> talent acquisition funnel
    for-companies/page.tsx                -> recruiter acquisition funnel
    jobs/
      page.tsx                            -> public job search
      [jobId]/
        page.tsx                          -> public job detail
  (auth)/
    sign-in/page.tsx
    sign-up/page.tsx
    forgot-password/page.tsx
    reset-password/page.tsx
    verify-email/page.tsx
    accept-invite/[token]/page.tsx
  (talent)/
    talent/
      onboarding/page.tsx
      profile/page.tsx
      portfolio/page.tsx
      availability/page.tsx
      applications/page.tsx
      applications/[applicationId]/page.tsx
      saved-jobs/page.tsx
      messages/page.tsx
      messages/[conversationId]/page.tsx
      settings/page.tsx
  (company)/
    company/
      select/page.tsx
      new/page.tsx
      [orgSlug]/
        dashboard/page.tsx
        jobs/page.tsx
        jobs/new/page.tsx
        jobs/[jobId]/page.tsx
        jobs/[jobId]/edit/page.tsx
        jobs/[jobId]/applications/page.tsx
        jobs/[jobId]/applications/[applicationId]/page.tsx
        members/page.tsx
        settings/page.tsx
        verification/page.tsx
        inbox/page.tsx
        inbox/[conversationId]/page.tsx
  admin/
    page.tsx
    users/page.tsx
    companies/page.tsx
    jobs/page.tsx
    applications/page.tsx
    moderation/page.tsx
    audit-logs/page.tsx
```

## Layout Boundaries

- `(marketing)` uses a public navigation and footer.
- `(auth)` uses a minimal centered auth layout.
- `(talent)` uses an authenticated talent dashboard layout.
- `(company)` uses an authenticated company workspace layout with organization switching.
- `admin` uses a platform-admin-only layout.

## Route Guards

### Public

- `/`
- `/about`
- `/for-talent`
- `/for-companies`
- `/jobs`
- `/jobs/[jobId]`
- `/sign-in`
- `/sign-up`
- `/forgot-password`
- `/reset-password`
- `/verify-email`
- `/accept-invite/[token]`

### Talent-only

- `/talent/onboarding`
- `/talent/profile`
- `/talent/portfolio`
- `/talent/availability`
- `/talent/applications`
- `/talent/applications/[applicationId]`
- `/talent/saved-jobs`
- `/talent/messages`
- `/talent/messages/[conversationId]`
- `/talent/settings`

### Company-member-only

- `/company/select`
- `/company/new`
- `/company/[orgSlug]/dashboard`
- `/company/[orgSlug]/jobs`
- `/company/[orgSlug]/jobs/new`
- `/company/[orgSlug]/jobs/[jobId]`
- `/company/[orgSlug]/jobs/[jobId]/edit`
- `/company/[orgSlug]/jobs/[jobId]/applications`
- `/company/[orgSlug]/jobs/[jobId]/applications/[applicationId]`
- `/company/[orgSlug]/members`
- `/company/[orgSlug]/settings`
- `/company/[orgSlug]/verification`
- `/company/[orgSlug]/inbox`
- `/company/[orgSlug]/inbox/[conversationId]`

### Admin-only

- `/admin`
- `/admin/users`
- `/admin/companies`
- `/admin/jobs`
- `/admin/applications`
- `/admin/moderation`
- `/admin/audit-logs`

## Feature Ownership

### Marketing

- Static content and SEO pages
- Public job search and job detail
- CTA flow into sign-up

### Talent Dashboard

- Profile completion progress
- Portfolio manager
- Saved jobs
- Application tracker
- Recruiter conversation view

### Company Dashboard

- Organization-aware navigation
- Job drafts and published job list
- Application pipeline by stage
- Team member management
- Company verification and settings

### Admin

- Moderation queues
- Account review screens
- Audit log search
- Manual intervention tooling

## Data Fetching Rule

- All data comes from the API service.
- Use server components for initial page fetches where possible.
- Use client components for forms, upload flows, filters, and real-time-ish dashboard interactions.
- File uploads should request a presigned URL from the API, upload directly to object storage, then finalize with the API.

## Recommended First Pages

Build these first:

- `/jobs`
- `/jobs/[jobId]`
- `/sign-up`
- `/talent/profile`
- `/talent/portfolio`
- `/talent/applications`
- `/company/new`
- `/company/[orgSlug]/jobs`
- `/company/[orgSlug]/jobs/new`
- `/company/[orgSlug]/jobs/[jobId]/applications`
