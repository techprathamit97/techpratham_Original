# API Performance-Testing Reference

Auto-generated catalogue of all `app/api/*` route handlers, with methods, auth status, query parameters and request-body fields — for load/performance testing (k6, Artillery, JMeter, etc.).

**Totals:** 106 routes · 45 auth-enforced (🔒) · 61 open (🔓)

## Before you test — read this

1. **Middleware gate.** `middleware.ts` **rejects browser navigations** to `/api/*` (requests with `Sec-Fetch-Mode: navigate` / `Sec-Fetch-Dest: document`). Your test client **must send** `Sec-Fetch-Mode: cors` (or any value that isn't `navigate`) and, for writes, a same-origin `Origin` header, or you'll get `403` before the handler runs.
2. **Rate limits (per client IP, per minute)** — also in `middleware.ts`:
   - `read` (GET): **300/min**
   - `write` (POST/PUT/PATCH/DELETE): **60/min**
   - `auth`-sensitive (`forgot-password`, `reset-password`, `student-login`, `trainer-login`, `register`): **20/min**
   - A load test that exceeds these gets `429` — raise the limits in `RATE_TIERS` while testing, or test from multiple IPs.
3. **🔒 auth routes** need a valid NextAuth session cookie (log in, copy the `next-auth.session-token` cookie into your test client). Some also need an **admin/accountant** role.
4. **Destructive methods** (POST/PUT/PATCH/DELETE) mutate real data — **test against a staging DB**, not production.

Legend: 🔒 = auth enforced · 🔓 = open · `q:` = query param · `b:` = request-body field · `[x]` = dynamic path segment.

---

## Public content reads (🔓 GET) — safe to load-test heavily

| Endpoint | Method | Params |
|---|---|---|
| `/api/course/link` | GET | `q: link` (required), `bustCache` |
| `/api/course/fetch` | GET | `q: category, limit, bustCache, t` |
| `/api/course/fetch-grouped` | GET | `q: bustCache` |
| `/api/course/filtered` | GET/POST | `q: category` |
| `/api/course/filtered/get-all` | GET | `q: category` |
| `/api/course/enrolled` | GET | `q: email, all` |
| `/api/get-course/trending` | GET | — |
| `/api/get-course/all-link` | GET | — |
| `/api/get-course/pages` | GET | `q: page` |
| `/api/get-course/total-count` | GET | — |
| `/api/search/courses` | GET | `q: q` (search term) |
| `/api/search/batches` | GET | `q: q, course, status, studentId, trainer` |
| `/api/category/fetch` | GET | — |
| `/api/category/parents` | GET | — |
| `/api/article/fetch` | GET | — |
| `/api/article/slugs` | GET | `q: slug` |
| `/api/blog` | GET | `q: page, limit, category, tag, author, search, status, sortBy, sortOrder` |
| `/api/blog/[slug]` | GET | `q: includeUnpublished, incrementView` |
| `/api/blog/home-posts` | GET | `q: page` |
| `/api/blog/unified` | GET | `q: page, limit, category, search, status, sortBy, sortOrder` |
| `/api/blog/unified/[slug]` | GET | — |
| `/api/blog/categories/unified` | GET | `q: activeOnly, includePostCount` |
| `/api/review/fetch` | GET | `q: page, limit, featured, minRating` |
| `/api/review/stats` | GET | — |

## Login / registration (🔓 — public by design, strict rate limit)

| Endpoint | Method | Params |
|---|---|---|
| `/api/register` | POST | ⏱️ auth-tier. `b:` registration fields |
| `/api/auth/forgot-password` | POST | ⏱️ auth-tier. `b: email` |
| `/api/auth/reset-password` | POST | ⏱️ auth-tier. `b: token, password` |
| `/api/auth/login-otp/request` | GET/POST | `b: email, password, recipient` |
| `/api/auth/login-otp/verify` | 🔒 POST | `b: email, otp` |
| `/api/verify-otp` | POST | `b:` otp fields |
| `/api/auth/[...nextauth]` | 🔒 (NextAuth) | NextAuth handler (sign-in/callback/session) |

## Payment (🔓 — public callbacks; verify gateway signatures)

| Endpoint | Method | Params |
|---|---|---|
| `/api/razorpay/create-order` | POST | `b:` order amount/details |
| `/api/razorpay/verify-payment` | POST | `b:` razorpay signature/payment ids |
| `/api/easebuzz/create-payment` | POST | `b:` payment details |
| `/api/easebuzz/verify-payment` | POST | `b:` txn details |
| `/api/easebuzz/save-transaction` | POST | `b:` txn details |
| `/api/easebuzz/payment-response` | POST | gateway form-post callback |
| `/api/callback` | POST | generic callback |

## Quiz & LMS

| Endpoint | Method | Auth | Params |
|---|---|---|---|
| `/api/quiz` | GET/POST | 🔓 | `q: active, category` |
| `/api/quiz/[id]` | GET/PUT/DELETE | 🔓 | path `[id]` |
| `/api/quiz/attempt` | GET/POST | 🔓 | `q: quizId, userId` |
| `/api/quiz/attempt/[id]` | GET | 🔓 | path `[id]` |
| `/api/quiz/attempts/analytics` | GET | 🔓 | `q: quizId` |
| `/api/quiz/check-eligibility` | GET | 🔒 | `q: quizId` |
| `/api/quiz/create-sample` | POST | 🔒 | — |
| `/api/quiz/fix-negative-marking` | POST/PUT | 🔒 | — |
| `/api/quiz/send-completion-email` | GET/POST | 🔓 (server-to-server) | `b:` email payload |
| `/api/quiz-module` | GET/POST | 🔓 | `q: active, category` |
| `/api/quiz-module/[id]` | GET/PUT/DELETE | 🔓 | path `[id]` |
| `/api/quiz-module/attempt` | POST | 🔓 | `b:` attempt payload |
| `/api/lms/content` | GET/POST/DELETE | 🔒 | `q: courseId, id, lessonSlug, sectionSlug, subSectionSlug, lite` |
| `/api/lms/content/all` | GET | 🔓 | — |
| `/api/lms/content/lesson` | DELETE | 🔒 | `q: courseId, lessonSlug` |
| `/api/lms/sidebar` | GET | 🔓 | `q: courseId, sectionId, lessonId` |
| `/api/lms/puck` | GET/POST | 🔓 | `q: courseId, sectionId, subSectionId, lessonId`; `b: ...ids, puckData` |
| `/api/lms/quizzes` | GET/POST | 🔒 | `q: courseLink` |
| `/api/lms/quiz-attempts` | GET/POST | 🔒 | `q: quizId, studentEmail` |
| `/api/lms/analytics` | GET | 🔒 | — |

## Course / category admin (🔒)

| Endpoint | Method | Params |
|---|---|---|
| `/api/course/create` | 🔒 POST | `b:` full course document |
| `/api/course/update` | 🔒 PATCH/PUT | `q: link`; `b: ...updateData` |
| `/api/course/delete` | 🔒 DELETE | `q: link` |
| `/api/course/priority` | 🔒 PATCH/PUT | `b: courseId, priority` or `updates[]` |
| `/api/course/verify` | 🔒 PATCH/PUT | `b: email, course_link, certificate, _id, ...updateData` |
| `/api/course/enrollment` | 🔒 POST | `b:` enrollment payload |
| `/api/course/requests` | 🔒 GET | — |
| `/api/course/fix-student-ids` | 🔒 POST | — |
| `/api/category/create` | 🔒 POST | `b:` category fields |
| `/api/category/update/[id]` | 🔒 PUT | path `[id]`; `b:` category fields |
| `/api/category/delete/[id]` | 🔒 DELETE | path `[id]` |
| `/api/article/create` | 🔒 POST | `b:` article fields |

## Invoice / leads / sales (🔒)

| Endpoint | Method | Params |
|---|---|---|
| `/api/invoice/fetch` | 🔒 GET | `q: page, limit, status, userId, invoiceId` |
| `/api/invoice/create` | 🔒 POST | `b: enrollmentId, items, tax, paymentMode, feeType, installmentDates, dueDate, paidDate` |
| `/api/invoice/auto-create` | 🔒 POST | `b: enrollmentId` |
| `/api/invoice/create-manual` | 🔒 POST | `b:` manual invoice fields |
| `/api/invoice/manage` | 🔒 DELETE/PATCH | `q: id`; `b: invoiceId, action, amount, paymentMode, ...` |
| `/api/invoice/fix-duplicates` | 🔒 POST | — |
| `/api/leads` | 🔒 GET/POST/PUT/DELETE | `q: id` |
| `/api/lead-management` | 🔒 GET/POST/PUT/DELETE | `q: id`; `b: _id, ...updateData` |
| `/api/sales-persons` | 🔒 GET/POST/DELETE | `q: id` |
| `/api/review/manage` | 🔒 GET/PATCH/DELETE | `q: id, page, limit, status`; `b: reviewId, action` |

## Users / email / uploads (🔒)

| Endpoint | Method | Params |
|---|---|---|
| `/api/users/update` | 🔒 PUT | `q: email`; `b:` user fields |
| `/api/users/update-role` | 🔒 PATCH | `b: email, roleType, position` |
| `/api/users/set-password` | 🔒 POST | `b: email, password, adminKey` |
| `/api/send-email` | 🔒 POST | `b: to, subject, message` |
| `/api/upload-payment-screenshot` | 🔒 POST | `b:` multipart file |
| `/api/event-image-uploading` | 🔒 POST/DELETE | `b: fileKey` (DELETE) / multipart (POST) |

## ⚠️ Open endpoints that mutate data or expose PII (test carefully — these are also the security gaps)

| Endpoint | Method | Params |
|---|---|---|
| `/api/users/email` | 🔓 GET | `q: email` — **returns a user record (PII)** |
| `/api/blog` | 🔓 POST/PUT | `b: action, postIds, data` (create/bulk-edit posts) |
| `/api/blog/[slug]` | 🔓 PUT/DELETE | edit/delete a post |
| `/api/blog/categories` | 🔓 POST/PUT/DELETE | `b: name, slug, description, seo, parentCategory, order, id, ...updateData` |
| `/api/blog/upload-image` | 🔓 POST/DELETE | `b: fileKey` / multipart |
| `/api/review` | 🔓 POST/PUT/DELETE | `q: approved, featured, published, id, page, limit`; `b: _id, ...updateData` |
| `/api/review/create` | 🔓 POST | `b: name, email, rating, review, profileImage, course, designation, company` |
| `/api/review/upload-image` | 🔓 POST | multipart |
| `/api/review-images` | 🔓 GET/POST/PUT/DELETE | `q: id`; `b: _id, ...updateData` |
| `/api/review-images/upload` | 🔓 POST/DELETE | multipart |
| `/api/event` | 🔓 GET/POST | `b:` event fields |
| `/api/event/[id]` | 🔓 PUT/DELETE | path `[id]` |
| `/api/upload-image` | 🔓 POST/DELETE | `b: fileKey` / multipart |
| `/api/upload-image-courses` | 🔓 POST/DELETE | `b: fileKey` / multipart |
| `/api/secure-pdf` | 🔓 GET | `q: key` (lead-gated; middleware-bypassed) |

---

*Generated from `app/api/**/route.{ts,js}`. Query params are extracted from `searchParams.get(...)`; body fields from handler destructuring — treat them as the primary inputs, but open each handler for exact required-vs-optional and validation rules before scripting writes.*
