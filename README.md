# Roomie — Smart Roommate Discovery & Compatibility Platform

> **"Find your space. Find your people."**

Roomie is a full-stack roommate discovery, lifestyle compatibility matching, and shared-living management platform built for college students, fresh graduates, and working professionals across major Indian cities (Bangalore, Gurugram, Mumbai, Pune, Delhi, Noida, Hyderabad) with an extensible architecture for international markets.

---

## Screenshots

### Landing Page
![Roomie Landing Page](screenshots/landing-page.png)

### Personalized Dashboard Overview
![Roomie Dashboard Overview](screenshots/dashboard-overview.jpg)

### Compatibility Quiz
![Roomie Compatibility Quiz](screenshots/compatibility-quiz.png)

> Add additional screenshots (e.g. `discover.png`, `rooms.png`, `messages.png`) inside the [`screenshots/`](screenshots/) folder and reference them here.

---

## 1. Key Features & Architecture

1. **8-Question Roommate Personality & Lifestyle Quiz (`src/data/quizQuestions.ts`, `src/components/PersonalityQuizView.tsx`)**
   - Conversational single-card mode and 10-category overview mode covering:
     1. Basic Lifestyle 
     2. Smoking, Drinking & Habits  with granular privacy controls
     3. Cleanliness & Organization 
     4. Food & Kitchen Habits 
     5. Social Life & Guests 
     6. Personality & Conflict Style 
     7. Sleep & Noise Preferences 
     8. Financial Compatibility 
     9. Room & Living Preferences 
     10. Fun Personality Prompts 

2. **7-Pillar Weighted Compatibility Engine (`src/lib/compatibilityEngine.ts`)**
   - Dynamically computes compatibility from actual user answers:
     - **Budget Compatibility**: 25%
     - **Lifestyle & Habits**: 25%
     - **Cleanliness**: 15%
     - **Sleep Schedule**: 10%
     - **Social Habits**: 10%
     - **Personality & Conflict Management**: 10%
     - **Food & Kitchen Preferences**: 5%
   - Mandatory Dealbreaker filtering (`Non-Smoker Only`, `Alcohol-Free`, `Strictly Vegetarian`, `No Pets`, `No Overnight Guests`, `Same Gender Only`).

3. **Tinder/Bumble-Style Discovery & 5-Section Profiles (`src/components/DiscoverRoommatesView.tsx`)**
   - Interactive swipe deck (`Pass`, `Super Like`, `Like & Match`) and side-by-side comparison grid.
   - Full 5-section profile modal (`About Me`, `My Lifestyle`, `My Living Preferences`, `My Dealbreakers`, `What I Am Looking For`).

4. **Zero-Brokerage Room Discovery & Property Listings (`src/components/RoomsDiscoveryView.tsx`)**
   - Filter by city, locality, monthly rent, furnishing, and gender preference.
   - Clearly labels sample listings as `Demo Sample Listing` while allowing users to publish new room listings.

5. **Matches, Real-Time Messaging & Video Intro Scheduling (`src/components/MessagesView.tsx`)**
   - Text messages, room photo attachments, voice note recording/playback, and in-app Video Call / Public Cafe Meetup scheduling.

6. **Roomie AI Assistant (`src/components/RoomieAIView.tsx`)**
   - Deep-dive Compatibility Explanation, personalized Conversation Starters, Conflict Prevention Playbook, AI Profile Bio Improver, and Side-by-Side Roommate Decision Assistant.

7. **Shared Living Dashboard (`src/components/SharedLivingView.tsx`)**
   - Monthly rent tracker, equal (50/50) or custom percentage utility/grocery bill splitting, rotating cleaning duty schedule, maintenance requests, and household charter.

8. **Trust, Safety & Admin Moderation (`src/components/MyProfileAndAdminView.tsx`)**
   - Email & Phone OTP verification workflow, granular habit privacy, confidential reporting, and an Admin Panel for managing users, listings, and safety reports.

---

## 2. Database Schema (`database/schema.sql`)

The relational database schema in `database/schema.sql` defines all **19 normalized tables** with primary keys, foreign keys, check constraints, and indexes:
1. `users`
2. `user_profiles`
3. `lifestyle_answers`
4. `roommate_preferences`
5. `user_photos`
6. `likes`
7. `matches`
8. `conversations`
9. `messages`
10. `properties`
11. `property_images`
12. `saved_properties`
13. `saved_profiles`
14. `reviews`
15. `reports`
16. `verifications`
17. `shared_expenses`
18. `cleaning_schedules`
19. `notifications`

---

## 3. REST API & WebSocket Documentation (`server/index.js`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns service health and configured external integration status |
| `POST` | `/api/auth/register` | Validates 18+ age requirement, hashes password with `crypto.scryptSync`, and returns signed HMAC-SHA256 JWT |
| `POST` | `/api/auth/login` | Authenticates user credentials with timing-safe hash verification and returns signed JWT |
| `WS` | `/socket.io` | Real-time Socket.io channel (`chat:message`) for instant messaging and presence |

---

## 4. Local Setup & Development Instructions

### Prerequisites
- Node.js 18+ and npm

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables (Optional)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
If external API keys (`DATABASE_URL`, `GOOGLE_CLIENT_ID`, `CLOUDINARY_CLOUD_NAME`, `VITE_GOOGLE_MAPS_API_KEY`, `GEMINI_API_KEY`) are omitted, Roomie runs out-of-the-box using its built-in persistent store and deterministic compatibility engine without pretending unconfigured external providers are live.

### Step 3: Start Development Server (Frontend + Express API)
```bash
npm run dev
```

### Step 4: Production Build
```bash
npm run build
npm run server
```
