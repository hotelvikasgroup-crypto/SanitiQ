# SanitiQ - QR-Based Housekeeping Ratings for Hotels

## Project Overview
SanitiQ is a professional QR-based housekeeping rating system that helps hotels improve service quality and staff accountability through instant guest feedback and comprehensive analytics.

## Purpose
Enable hotels to collect real-time housekeeping feedback from guests via QR codes placed in rooms, while providing hotel management with analytics and performance tracking tools.

## User Personas
1. **Hotel Guests**: Scan QR codes in their rooms to quickly rate cleanliness
2. **Hotel Administrators**: Manage rooms, staff, and view analytics dashboard
3. **Housekeeping Staff**: Their performance is tracked and measured

## Core Features (MVP)
- **Guest Rating System**: Mobile-optimized rating form (1-5 stars, comments, photo upload) accessible via QR code
- **QR Code Generation**: Unique QR codes for each room linking to rating forms
- **Admin Dashboard**: Real-time analytics with metrics, charts, and recent ratings
- **Room Management**: CRUD operations for hotel rooms
- **Staff Management**: CRUD operations for housekeeping staff with performance tracking
- **Ratings Management**: View all ratings with filtering (date, room, staff) and CSV export
- **Admin Authentication**: Secure access via Replit Auth
- **Photo Uploads**: Guests can upload photos of room conditions via object storage

## Tech Stack
- **Frontend**: React + TypeScript, Wouter (routing), TanStack Query (data fetching)
- **UI**: Shadcn UI components, Tailwind CSS
- **Backend**: Express.js, Node.js
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Replit Auth (OpenID Connect)
- **Storage**: Replit Object Storage for guest photos
- **Charts**: Recharts for analytics visualization
- **QR Codes**: qrcode.react library

## Project Structure
```
├── client/
│   └── src/
│       ├── components/
│       │   ├── ui/          # Shadcn UI components
│       │   ├── app-sidebar.tsx
│       │   └── ObjectUploader.tsx
│       ├── pages/
│       │   ├── landing.tsx      # Landing page for logged-out users
│       │   ├── dashboard.tsx    # Admin dashboard with stats
│       │   ├── ratings.tsx      # Ratings list with filters
│       │   ├── rooms.tsx        # Room management
│       │   ├── staff.tsx        # Staff management
│       │   ├── qr-codes.tsx     # QR code generation
│       │   └── rate-room.tsx    # Guest rating form (public)
│       ├── hooks/
│       │   └── useAuth.ts       # Authentication hook
│       └── App.tsx              # Main app with routing
├── server/
│   ├── routes.ts       # API endpoints
│   ├── storage.ts      # Database operations
│   ├── db.ts           # Database connection
│   ├── replitAuth.ts   # Replit Auth configuration
│   ├── objectStorage.ts # Object storage service
│   └── objectAcl.ts    # Object storage ACL
└── shared/
    └── schema.ts       # Drizzle schema and types
```

## Database Schema
- **users**: Admin users (Replit Auth)
- **sessions**: Session storage (Replit Auth)
- **hotels**: Hotel information
- **rooms**: Hotel rooms with room numbers and floors
- **staff**: Housekeeping staff members
- **ratings**: Guest ratings with room, staff, rating (1-5), comment, photo URL

## Design System
- **Colors**: Professional hotel blues and whites
- **Typography**: Inter (body), Sora (headings)
- **Spacing**: Consistent use of p-4, p-6, p-8
- **Components**: Shadcn UI with proper variants
- **Interactions**: hover-elevate and active-elevate-2 for smooth UX

## User Journeys

### Guest Journey
1. Guest scans QR code in room
2. Opens mobile-optimized rating page with room number displayed
3. Selects 1-5 star rating
4. Optionally adds name, comment, and photo
5. Submits rating
6. Sees thank you message

### Admin Journey
1. Admin logs in via Replit Auth
2. Views dashboard with overview metrics and charts
3. Manages rooms and staff
4. Reviews ratings with filters
5. Generates/downloads QR codes for rooms
6. Exports rating data to CSV

## Recent Changes
- Initial setup complete with all MVP features implemented
- Frontend components built with exceptional visual quality
- Database schema defined with proper relations
- Replit Auth, PostgreSQL, and Object Storage configured

## Next Steps (Post-MVP)
- Email/SMS notifications for low ratings
- Multi-hotel support for hotel chains
- Advanced analytics with trends and comparisons
- Staff login accounts with individual dashboards
- Multilingual support
- AI-powered sentiment analysis
