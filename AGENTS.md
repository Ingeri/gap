<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Golden Art Painting project rules

### Stack

- Next.js 16 App Router with application code under `src/`.
- Tailwind CSS v4.
- Prisma 7 with PostgreSQL (local development and Supabase in production).
- `motion` via `motion/react` for interactive motion.
- `zod` for validation and `lucide-react` for icons.
- Cloudinary for production media storage; local disk uploads in development.

### Commands

- `pnpm dev` — run the development server.
- `pnpm build` — create a production build.
- `npx prisma migrate dev` — create and apply a development migration.
- `npx prisma generate` — generate the Prisma client.

### Architecture

- Keep data fetching in Server Components. Use `"use client"` only for interactive UI and `motion` components.
- Route all media uploads and deletes through `src/lib/storage.ts` (planned for Phase 3). Never import `cloudinary` or `fs` directly inside page or component files.
- Keep local uploads inside `/public/uploads/` (git-ignored) and tracked demo images inside `/public/seed/`.
- Validate all API and Server Action input with Zod.

### Design system

- Gallery Charcoal: `#141414`
- Warm Off-White/Cream: `#FAF8F5`
- Soft Stone: `#EAE5DC`
- Muted Ink: `#6B655D`
- Golden Art Accent: `#C9A24A`
