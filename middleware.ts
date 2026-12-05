import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { rateLimit, getClientIp } from "@/lib/rateLimit";

/**
 * API access control.
 *
 * Goal: stop people opening endpoints like
 * https://www.techpratham.com/api/course/fetch directly in a browser, while
 * leaving every in-app request working exactly as before.
 *
 * How it distinguishes the two:
 *   - Typing a URL, clicking a link, or submitting a form is a *navigation*.
 *     Browsers set Sec-Fetch-Mode: navigate and Sec-Fetch-Dest: document on
 *     those, and page JavaScript cannot override either header.
 *   - fetch() from your own pages sends Sec-Fetch-Mode: cors or same-origin.
 *
 * So navigations to /api/* are rejected, and the application is untouched.
 *
 * LIMITS - read before relying on this:
 *   This does NOT stop a scripted client. curl can set any header it likes,
 *   including Sec-Fetch-Mode and Origin. Nothing shipped to a browser can
 *   prevent replay, because the client already has everything it needs.
 *   Real protection is per-endpoint authorisation based on the signed-in user
 *   (see lib/apiAuth.ts). This middleware raises the floor; it is not the wall.
 */

/** Paths that must keep working for navigations and cross-site posts. */
const BYPASS_PREFIXES = [
  // NextAuth's own endpoints. OAuth callbacks and sign-in redirects ARE
  // navigations, so blocking these breaks login entirely.
  "/api/auth",

  // Easebuzz submits a form from their payment page back to this endpoint.
  // That arrives as a cross-site navigation with a foreign Origin.
  "/api/easebuzz/payment-response",

  // pdf.js issues ranged requests, and the lead-gated download uses
  // window.open() which is a navigation.
  "/api/secure-pdf",

  // Called server-to-server by /api/easebuzz/payment-response after a
  // successful payment. Server requests carry no Sec-Fetch headers.
  // Reading leads is still protected by the role guard in the route itself.
  "/api/leads",

  // Called server-to-server by /api/quiz/attempt.
  "/api/quiz/send-completion-email",
];

/** Methods that change state and therefore need an origin check. */
const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Rate-limit tiers. Numbers are "requests per window per client IP".
 * Tune to your real traffic — these are deliberately generous so normal users
 * and SSR bursts never hit them, while a flood does.
 *
 *   auth   : login / password reset — brute-force sensitive, kept tight.
 *   write  : any state-changing request (POST/PUT/PATCH/DELETE).
 *   read   : everything else (GET). SSR can fan out several reads per page
 *            load, so this is high.
 */
const RATE_TIERS = {
  auth: { limit: 20, windowMs: 60_000 },    // 20 / minute
  write: { limit: 60, windowMs: 60_000 },   // 60 / minute
  read: { limit: 300, windowMs: 60_000 },   // 300 / minute
} as const;

/** Endpoints where brute-force is the main risk — get the strict auth tier. */
const AUTH_SENSITIVE_PREFIXES = [
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/student-login",
  "/api/auth/trainer-login",
  "/api/register",
];

function pickTier(pathname: string, method: string) {
  if (AUTH_SENSITIVE_PREFIXES.some((p) => pathname.startsWith(p))) {
    return { name: "auth", ...RATE_TIERS.auth };
  }
  if (WRITE_METHODS.has(method.toUpperCase())) {
    return { name: "write", ...RATE_TIERS.write };
  }
  return { name: "read", ...RATE_TIERS.read };
}

function deny(message: string, status: number) {
  return NextResponse.json(
    { status: "error", message },
    {
      status,
      headers: {
        // Keep API responses out of search results.
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "no-store",
      },
    }
  );
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  /**
   * Rate limiting runs FIRST, before the bypass check, so even bypassed
   * endpoints (login, payment callbacks) are protected against floods.
   * The developer bypass below is checked here too so devs are never throttled.
   */
  const devSecretRL = process.env.API_DEV_SECRET;
  const presentedRL =
    req.headers.get("x-dev-access") ?? req.cookies.get("dev_access")?.value;
  const isDeveloperRL = Boolean(devSecretRL) && presentedRL === devSecretRL;

  if (!isDeveloperRL) {
    const ip = getClientIp(req.headers);
    const tier = pickTier(pathname, req.method);
    const rl = rateLimit(ip, tier.name, tier.limit, tier.windowMs);

    if (!rl.allowed) {
      return NextResponse.json(
        { status: "error", message: "Too many requests. Please slow down." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rl.retryAfter),
            "X-RateLimit-Limit": String(tier.limit),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(Math.ceil(rl.resetAt / 1000)),
            "X-Robots-Tag": "noindex, nofollow",
            "Cache-Control": "no-store",
          },
        }
      );
    }
  }

  if (BYPASS_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }

  /**
   * Escape hatch for debugging endpoints directly in a browser.
   *
   * Middleware runs on the edge runtime and cannot query MongoDB, and the
   * NextAuth session token carries no role (authOptions defines no jwt
   * callback), so a real "developer" role check is not possible here without
   * changing the auth configuration. A shared secret is used instead.
   *
   * Set API_DEV_SECRET in the environment, then either send the header
   * x-dev-access, or set a dev_access cookie to the same value. Leave
   * API_DEV_SECRET unset to disable the bypass completely.
   */
  const devSecret = process.env.API_DEV_SECRET;
  const presented =
    req.headers.get("x-dev-access") ?? req.cookies.get("dev_access")?.value;
  const isDeveloper = Boolean(devSecret) && presented === devSecret;

  if (isDeveloper) {
    return NextResponse.next();
  }

  // 1. Block direct browser navigation to API routes.
  const fetchMode = req.headers.get("sec-fetch-mode");
  const fetchDest = req.headers.get("sec-fetch-dest");

  if (fetchMode === "navigate" || fetchDest === "document") {
    return deny("This endpoint is not directly accessible.", 403);
  }

  /**
   * "Organization only" gate — blocks external tools (Postman / curl / scrapers).
   *
   * A genuine browser fetch from our own pages sends Sec-Fetch-Site: same-origin
   * (or same-site). Our server-to-server SSR renders send the x-internal-request
   * secret (see lib/internalFetch.ts). Anything with NEITHER — Postman, curl —
   * is rejected with the same message other sites use.
   *
   * ACTIVE ONLY when INTERNAL_API_SECRET is set, so leaving it unset preserves
   * the previous permissive behaviour (fail-open — can never take the site down).
   *
   * NOTE: HTTP headers are forgeable, so this only raises the floor against
   * casual direct access. Truly sensitive endpoints still need per-endpoint auth
   * (see lib/apiAuth.ts) — this is not a substitute for it.
   */
  const orgSecret = process.env.INTERNAL_API_SECRET;
  if (orgSecret) {
    const site = req.headers.get("sec-fetch-site");
    const isBrowserSameOrigin = site === "same-origin" || site === "same-site";
    const isInternal = req.headers.get("x-internal-request") === orgSecret;
    if (!isBrowserSameOrigin && !isInternal) {
      return deny("Routes are only accessible by the organization.", 403);
    }
  }

  /**
   * 2. Reject requests that a browser has explicitly marked as cross-site.
   *
   * Only applied when Sec-Fetch-Site is actually present. A MISSING header must
   * be allowed through, because this application renders itself by calling its
   * own API server-to-server from getServerSideProps, and server-side fetch
   * sends no Sec-Fetch-* headers at all. Examples that break otherwise:
   *
   *   pages/index.tsx          -> /api/get-course/trending, /api/course/fetch-grouped
   *   pages/courses.tsx        -> /api/get-course/pages, /api/course/fetch-grouped
   *   courses/[coursedata]     -> /api/course/link
   *   courses/domain/[...]     -> /api/category/fetch, /api/course/filtered/get-all
   *   blog.tsx, blog/[...]     -> /api/blog/unified, /api/blog/categories/unified
   *   quiz/index, quiz/result  -> /api/quiz, /api/quiz/attempt/[id]
   *   easebuzz/create-payment  -> /api/easebuzz/save-transaction
   *
   * Consequence: because a server render and a Postman request are
   * indistinguishable at the header level, tools like Postman and curl are NOT
   * blocked here. Per-endpoint authorisation in lib/apiAuth.ts is the only
   * thing that actually stops them.
   */
  const fetchSite = req.headers.get("sec-fetch-site");

  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return deny("Cross-site requests are not permitted.", 403);
  }

  // 3. Reject cross-origin writes. Only enforced when an Origin is present;
  //    same-origin GETs and server-to-server calls send none.
  if (WRITE_METHODS.has(req.method.toUpperCase())) {
    const origin = req.headers.get("origin");

    if (origin) {
      const allowed = new Set<string>([req.nextUrl.origin]);

      const configured = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/+$/, "");
      if (configured) {
        allowed.add(configured);
        // The site is reachable on both apex and www, so accept either form of
        // whichever one is configured.
        try {
          const url = new URL(configured);
          const host = url.host.replace(/^www\./, "");
          allowed.add(`${url.protocol}//${host}`);
          allowed.add(`${url.protocol}//www.${host}`);
        } catch {
          // Malformed NEXT_PUBLIC_BASE_URL; the nextUrl.origin entry still applies.
        }
      }

      if (!allowed.has(origin)) {
        return deny("Cross-origin requests are not permitted.", 403);
      }
    }
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = {
  matcher: "/api/:path*",
};
