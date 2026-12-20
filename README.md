# Golden Art Painting (`gap`)

A modern fine-art gallery, exhibition auction platform, and multi-role studio CMS built for **Golden Art Painting**. Designed with an editorial aesthetic (`#141414` charcoal, `#FAF8F5` cream, `#EAE5DC` stone, and `#C9A24A` gold accent) and smooth `motion/react` transitions.

---

## Table of Contents

- [Golden Art Painting (`gap`)](#golden-art-painting-gap)
  - [Table of Contents](#table-of-contents)
  - [Features](#features)
    - [Public Experience](#public-experience)
    - [3 Dedicated Role Dashboards (RBAC)](#3-dedicated-role-dashboards-rbac)
  - [Tech Stack](#tech-stack)
  - [Getting Started](#getting-started)
    - [1. Clone \& Install Dependencies](#1-clone--install-dependencies)

---

## Features

### Public Experience
- **Brand & Editorial Pages:** Home (`/`), About (`/about`), Services (`/services`), and Contact (`/contact`) with artwork and service inquiry routing.
- **Interactive Gallery (`/gallery`):** Filterable artwork showcase by category, medium, year, and status (`Available` / `Sold`) with a keyboard-accessible full-screen lightbox (`Escape`, `ArrowLeft`, `ArrowRight`).
- **Exhibition & Live Bidding (`/exhibition`):** Curated walkthrough of the active exhibition, past exhibition archives, and transactional auction bidding.
- **Global Auth Modals:** Clean **Sign In** and **Create Account** overlay modal accessible from anywhere in the app—no exposed admin link in the public navbar. Automatically routes users to their role's dashboard after login.

### 3 Dedicated Role Dashboards (RBAC)

| Role | Route | Key Capabilities |
| :--- | :--- | :--- |
| **Buyer / Collector (`USER`)** | `/account` | Browse freely without an account; authenticated buyers can place bids on exhibition pieces, track `WINNING` / `OUTBID` statuses, manage saved favorites (`SavedArtwork`), follow inquiry statuses, receive notifications, and update profile settings. |
| **Artist (`ARTIST`)** | `/artist` | Upload, edit, and delete **only their own** artworks; track real-time insights (views, inquiries, active bids, highest bid, sold count); view bids and inquiries linked to their pieces; manage public artist bio and studio avatar. |
| **Admin (`ADMIN`)** | `/admin` | Full platform control: user management & role promotion/suspension, global artwork/exhibition/service CRUD, exhibition bid moderation & cancellation, inquiry inbox, and an immutable **Activity & Audit Log** recording who did what, on which entity, and when. |

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript
- **Styling & Motion:** Tailwind CSS v4, `motion/react`
- **Database & ORM:** PostgreSQL + Prisma 7 (`@prisma/adapter-pg`, `pg`)
- **Validation:** Zod
- **Authentication:** Stateless signed `HttpOnly` session cookies (`scryptSync` + `timingSafeEqual`), `SameSite=Lax`
- **Media Storage:** Abstracted `src/lib/storage.ts` adapter (local `/public/uploads/` in development, Cloudinary in production)
- **Package Manager:** `pnpm`

---

## Getting Started

### 1. Clone & Install Dependencies
```bash
git clone [https://github.com/Ingeri/gap.git](https://github.com/Ingeri/gap.git)
cd gap
pnpm install
