# Seminar

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## About

A virtual classroom platform connecting students with subject teachers for live, one-on-one video sessions.

Students can browse teachers by subject and price, follow the ones they're interested in, and book 30 or 60-minute sessions based on real-time availability. Teachers manage their own profile, availability calendar, and bookings from a single dashboard. Sessions take place in-app via live video, with reviews and ratings afterward.

## Core features

- Email/password authentication with role-based access (student / teacher)
- Teacher profiles: subject, pricing, intro video, resume, and work experience (file uploads via UploadThing)
- Follow system gating session booking and messaging
- Teacher-managed weekly availability, stored in UTC, booked in the viewer's local time
- Session booking with overlap prevention
- Live video sessions, 1-to-1 chat, and post-session reviews
- AI-assisted quiz/poll generation for teachers _(planned)_

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Drizzle ORM, PostgreSQL (Neon), Auth.js, UploadThing, LiveKit (video), Socket.IO + Redis (chat).

## Known limitations

- Booking overlap is currently prevented at the application level (a time-range overlap check at creation time). A database-level `EXCLUDE USING gist` constraint, which would close the small remaining race-condition window where two near-simultaneous requests could both pass the check, is a planned improvement but requires a hand-written SQL migration since Drizzle's schema builder doesn't yet support exclusion constraints natively.
- Pricing is informational only; no real payment processing is integrated (a deliberate scope decision — payment flows were already built and demonstrated in an earlier project, [GearShare]).
- No cancellation-fee or recurring-availability-exception logic yet.

## Booking Overlap sql

CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE "teacherBookings"
ADD CONSTRAINT no_overlapping_bookings
EXCLUDE USING gist (
"teacherId" WITH =,
tstzrange("startTime", "endTime") WITH &&
);
