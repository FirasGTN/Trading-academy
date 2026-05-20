# TODO - Purchase & Access Refactor

## Step 1 — Repo analysis checkpoints

- [x] Identify current access checks (`enrolledCourses` only)
- [x] Identify current checkout/order creation flow
- [x] Identify current Firestore collections and rules

## Step 2 — Create new architecture foundation

- [ ] Add centralized access logic: `src/services/accessService.js`
- [ ] Add hook wrapper: `src/hooks/useCourseAccess.js`

## Step 3 — Firestore schema & constants

- [ ] Add `subscriptions` to `src/firebase/collections.js`
- [ ] Update `courses` documents with `access` shape
- [ ] Update `users` documents with `subscription` shape
- [ ] Extend `firestore.rules` for new fields and safe order updates

## Step 4 — Orders/subscriptions service layer

- [ ] Extend `src/services/orderService.js` to support order.type: `course | subscription`
- [ ] Add `src/services/subscriptionService.js` (plan + course assignment helpers)

## Step 5 — Checkout UI rebuild

- [ ] Update `src/components/CheckoutModal.jsx` for both purchase types
- [ ] Update `src/pages/CheckoutPage.jsx` for both purchase types
- [ ] Update `src/components/LearnSection.jsx` to use real course access type + subscription plan checkout

## Step 6 — Centralize access checks in all pages

- [ ] Update `src/pages/CourseDetailsPage.jsx` and `src/pages/CoursePlayerPage.jsx`
- [ ] Update dashboard pages filtering “enrolled courses”

## Step 7 — Admin UI rebuild

- [ ] Update `src/components/admin/CourseManagementEditor.jsx` to manage `access` settings
- [ ] Add admin pages for subscription plans + analytics

## Step 8 — Migration/backward compatibility

- [ ] Implement legacy fallback: treat `enrolledCourses` as entitled until purchase fields exist
- [ ] (Optional) Add background migration utility

## Step 9 — Testing

- [ ] Run build/tests and verify access flow end-to-end
- [ ] Validate Firestore rules (lint/static review)
