# 🎬 CineBook — Online Movie Ticket Booking System

**CineBook** is a modern, responsive React 19 single-page application for discovering movies via the live **TMDB (The Movie Database) REST API**, inspecting rich movie metadata, selecting interactive cinema seats, and managing ticket reservations with persistent browser storage.

> **Evaluation-III Milestone:** Upgraded with live TMDB REST API integration, custom React hooks (`useMovies`, `useMovieDetails`, `useDebounce`), protected & lazy-loaded React Router v7 routes, Redux Toolkit + Context API state separation, comprehensive form validation, and automated unit, component, and integration testing using Vitest + React Testing Library.

---

## ✨ Features

- **Live TMDB Movie Catalog & Search:**
  - Browse **Popular**, **Now Playing**, and **Top Rated** movies fetched live from TMDB.
  - Debounced real-time movie search (`400ms`) with `AbortController` request cancellation and in-memory caching.
  - Client-side genre filtering, sorting (rating, title A–Z/Z–A, release year), and **Load More** pagination.
  - Explicit **Loading skeletons**, **Success**, **Empty**, **API Error + Retry**, and **Missing API Key configuration** UI states.
- **Dynamic Movie Details (`/movies/:id`):**
  - Displays TMDB poster, hero backdrop, genres, rating, runtime, tagline, synopsis, director, cast, daily showtimes, and recommended similar movies.
- **Interactive Seat Selection & Booking (`/booking/:id` — Protected Route):**
  - Interactive 6×8 theater map (Rows `A–D` Standard, Rows `E–F` VIP at `1.35×` base price) + `₹20` per-seat convenience fee.
  - Live per-showtime seat occupancy tracking: confirmed bookings occupy seats; cancelled bookings immediately release them.
  - Enforces a maximum of 8 seats per booking, prevents duplicate bookings, and validates Indian mobile numbers (`6–9` prefix, 10 digits).
  - *Note:* Booking confirmation and authentication are **frontend demonstration workflows** persisted in `localStorage`; no real payment gateway or production auth server is connected.
- **Favourites Watchlist (`/favourites`) & Booking History (`/my-bookings`):**
  - Add/remove favourites from any movie card or details page with Redux Toolkit + `localStorage` persistence.
  - Filter bookings by **All**, **Confirmed**, or **Cancelled**, and cancel tickets with immediate seat release.
- **Responsive UI & Accessibility:**
  - Semantic HTML5, CSS Grid & Flexbox, smooth transitions, accessible forms (`aria-invalid`, `role="alert"`), skip-to-content link, and zero horizontal overflow across mobile, tablet, and desktop viewports.

---

## 🛠️ Technologies Used

- **Frontend:** React 19, Vite 8, React Router DOM v7 (`React.lazy` & `Suspense`)
- **State Management:** Redux Toolkit (`bookingSlice`, `favouritesSlice`) + React Context API (`AuthProvider`, `BookingProvider`)
- **API:** TMDB REST API v3 (`fetch` + `AbortController`)
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
- **Code Quality:** Oxlint (`oxlint`)

---

## 📁 Folder Structure

```text
├── public/
│   ├── _redirects              # Netlify SPA routing fallback
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── common/             # ProtectedRoute, StateFeedback (Skeletons, ErrorState, EmptyState)
│   │   ├── layout/             # MainLayout (Navbar + Outlet + Footer)
│   │   ├── BookingForm.jsx
│   │   ├── Footer.jsx
│   │   ├── MovieCard.jsx
│   │   ├── MovieGrid.jsx
│   │   ├── Navbar.jsx
│   │   └── SeatSelector.jsx
│   ├── context/                # AuthContext, AuthProvider, BookingContext, BookingProvider
│   ├── hooks/                  # useAuth, useBooking, useDebounce, useMovies, useMovieDetails
│   ├── pages/                  # Home, Movies, MovieDetails, Booking, MyBookings, Favourites, Login, Signup, About, Contact, NotFound
│   ├── services/               # tmdbApi.js (TMDB REST integration + normalization)
│   ├── store/                  # store.js, bookingSlice.js, favouritesSlice.js
│   ├── utils/                  # movieHelpers.js, validation.js
│   └── tests/
│       ├── setup.js
│       ├── testUtils.jsx
│       ├── unit/               # movieHelpers, validation, bookingSlice, favouritesSlice, tmdbApi
│       ├── components/         # Navbar, MovieCard, MovieGrid, Forms, SearchAndStates
│       └── integration/        # cinebookWorkflows (10 end-to-end user flows)
├── .env.example                # Template for VITE_TMDB_API_KEY
├── .gitignore
├── package.json
├── vercel.json                 # Vercel SPA rewrite configuration
└── vite.config.js              # Vite build chunking & Vitest configuration
```

---

## 🚀 Installation & API Configuration

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure TMDB API Key

Create a `.env` file in the project root (never commit `.env` to GitHub; it is listed in `.gitignore`):

```bash
cp .env.example .env
```

Set your TMDB v3 API key in `.env`:

```env
VITE_TMDB_API_KEY=your_tmdb_api_key_here
```

> **Security Note:** Variables prefixed with `VITE_` are embedded into the client bundle by Vite and are visible in the browser. Never place private backend secrets or payment keys in frontend environment variables.

---

## 💻 Running the Application

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create an optimized production build in `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run Oxlint static code analysis |
| `npm test` | Run Vitest in interactive watch mode |
| `npm run test:run` | Execute the complete Vitest suite once |
| `npm run test:coverage` | Execute tests and generate a coverage report |

---

## 🌐 Deployment (Vercel / Netlify)

SPA fallback files are pre-configured (`vercel.json` for Vercel and `public/_redirects` for Netlify) so direct navigation to `/movies/157336` or `/my-bookings` works in production.

1. Push the repository to GitHub (confirm `.env`, `node_modules/`, and `dist/` are ignored).
2. Connect the repository in **Vercel** or **Netlify**.
3. Set Build Command to `npm run build` and Output Directory to `dist`.
4. Add `VITE_TMDB_API_KEY` in the hosting platform's **Environment Variables** dashboard and deploy.
# Cinebook
