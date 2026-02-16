# Plan & Play - Manager Portal

A web-based manager portal for indoor cricket arena booking management. Built with Next.js, MongoDB, and real-time updates via Pusher.

## Features

- **Google OAuth Login** — Sign in with Google, auto-provisioned free trial subscription
- **Arena Onboarding** — Set up arena details, nets, operating hours, images (Cloudinary)
- **Booking Management** — View, accept, reject, and cancel bookings with filter tabs (New, Today, Tomorrow, Accepted, Cancelled, Custom Date)
- **Manual Bookings** — Create walk-in bookings with auto net assignment and conflict detection
- **Real-Time Updates** — Pusher-powered live sync across multiple managers
- **Dashboard Analytics** — Booking metrics, daily charts, peak hours, cancellation rates
- **Subscription Lifecycle** — Active → Grace Period (7 days) → Suspended with full-screen block

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS 4, Recharts
- **Backend:** Next.js API Routes, MongoDB/Mongoose, NextAuth.js (JWT)
- **Services:** Pusher (real-time), Cloudinary (images), Google OAuth

## Getting Started

### Prerequisites

- Node.js v18+ (see `.nvmrc`)
- MongoDB instance (local or Atlas)
- Google OAuth credentials
- Pusher account
- Cloudinary account

### Environment Variables

Copy `.env.example` to `.env.local` and fill in the values:

```env
MONGODB_URI=mongodb+srv://...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<random-secret>
GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=<from Google Cloud Console>
PUSHER_APP_ID=<from Pusher>
PUSHER_KEY=<from Pusher>
PUSHER_SECRET=<from Pusher>
PUSHER_CLUSTER=<e.g. mt1>
NEXT_PUBLIC_PUSHER_KEY=<same as PUSHER_KEY>
NEXT_PUBLIC_PUSHER_CLUSTER=<same as PUSHER_CLUSTER>
CLOUDINARY_CLOUD_NAME=<from Cloudinary>
CLOUDINARY_API_KEY=<from Cloudinary>
CLOUDINARY_API_SECRET=<from Cloudinary>
```

### Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/
│   ├── api/                  # API routes
│   │   ├── auth/             # NextAuth Google OAuth
│   │   ├── bookings/         # Booking CRUD & suggestions
│   │   ├── dashboard/        # Analytics metrics
│   │   ├── subscription/     # Subscription status
│   │   ├── manager/          # Manager & onboarding
│   │   ├── arena/            # Arena details & images
│   │   └── pusher/           # Pusher channel auth
│   ├── calendar/             # Bookings page (filter tabs + card list)
│   ├── dashboard/            # Analytics & charts
│   ├── dues/                 # Subscription management
│   ├── login/                # Google sign-in
│   ├── onboarding/           # Arena setup wizard
│   └── settings/             # Arena settings
├── components/
│   ├── layout/               # AppShell, Sidebar, TopBar
│   ├── bookings/             # BookingModal, ManualBookingForm
│   ├── calendar/             # BookingCard
│   ├── dashboard/            # MetricCard, charts
│   ├── onboarding/           # ArenaForm, ImageUploader
│   ├── notifications/        # NotificationModal
│   ├── providers/            # Session & Pusher providers
│   └── ui/                   # Modal, StatusBadge, LoadingSpinner
├── models/                   # Mongoose schemas (Manager, Arena, Booking, Subscription)
├── lib/                      # Utilities (db, auth, pusher, cloudinary, slot utils)
└── middleware.js              # Auth & onboarding route protection
```

## API Routes

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/bookings` | GET | Fetch bookings (filter by date/status) |
| `/api/bookings` | POST | Create manual booking |
| `/api/bookings/[id]` | PATCH | Update booking status |
| `/api/bookings/[id]/suggestions` | GET | Get alternative time slots |
| `/api/dashboard` | GET | Dashboard metrics |
| `/api/subscription` | GET | Check subscription status |
| `/api/arena` | GET/POST | Get/update arena details |
| `/api/arena/images` | POST | Upload images to Cloudinary |
| `/api/manager/onboarding` | POST | Complete onboarding |
| `/api/pusher/auth` | POST | Authenticate Pusher channels |

## Database Models

- **Manager** — Google-authenticated user linked to an arena
- **Arena** — Venue with name, location, nets, operating hours, images
- **Booking** — Customer booking with date, time, net, status (NEW/ACCEPTED/REJECTED/CANCELLED)
- **Subscription** — Billing lifecycle (active/grace/suspended) with plan type and dates
