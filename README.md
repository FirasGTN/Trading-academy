# TradeAcademy Pro

Premium React platform for selling and delivering trading courses with a conversion-focused UI and full Firebase + Cloudinary-ready architecture.

## Tech Stack

- React (functional components)
- Tailwind CSS
- Framer Motion
- Firebase Authentication + Firestore
- Cloudinary upload service
- React Router protected routes
- React Context API for auth state
- Toast notifications (`react-hot-toast`)

## Features Implemented

- Premium dark trading landing page with animated hero, stats, features, featured courses, testimonials, and FAQ.
- Courses directory with search, category filter, difficulty filter, wishlist, and dynamic Firestore integration.
- Course details with curriculum, enrollment flow, review submission, and continue-learning actions.
- Student dashboard with:
  - My Courses
  - Progress
  - Downloads
  - Profile
  - Settings
- Course player with lesson navigation, completion toggles, notes, and resource downloads.
- Authentication pages:
  - Login
  - Register
  - Forgot Password
- Admin dashboard with:
  - Course CRUD
  - Lesson management
  - Cloudinary upload modals (thumbnail/video/file)
  - Users table
  - Purchases table

## Folder Structure

```txt
src/
  components/
  pages/
  hooks/
  context/
  services/
  layouts/
  routes/
  firebase/
  utils/
  data/
```

## Firebase Collections

- `users`: `uid`, `name`, `email`, `role`, `enrolledCourses`, `wishlist`
- `courses`: `title`, `description`, `price`, `category`, `thumbnail`, `lessons`, `difficulty`, `lessonsCount`
- `progress`: `userId`, `courseId`, `completedLessons`, `percentComplete`
- `orders`: `userId`, `courseId`, `paymentStatus`
- `reviews` and `wishlists` utilities are included as extensions

## Environment Setup

1. Copy `.env.example` to `.env`.
2. Fill Firebase values:
   - `REACT_APP_FIREBASE_API_KEY`
   - `REACT_APP_FIREBASE_AUTH_DOMAIN`
   - `REACT_APP_FIREBASE_PROJECT_ID`
   - `REACT_APP_FIREBASE_STORAGE_BUCKET`
   - `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
   - `REACT_APP_FIREBASE_APP_ID`
3. Fill Cloudinary values:
   - `REACT_APP_CLOUDINARY_CLOUD_NAME`
   - `REACT_APP_CLOUDINARY_UPLOAD_PRESET`

When Firebase config is missing, the app automatically falls back to demo/mock mode for UI preview.

## Scripts

- `npm start` - run dev server
- `npm run build` - create production build
- `npm test` - run tests

## Payment Integration Readiness

Order and enrollment logic is separated in service modules (`orderService`, `courseService`) so Stripe/PayPal can be integrated without touching page-level UI logic.
