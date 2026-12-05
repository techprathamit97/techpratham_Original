/**
 * internalFetch — a drop-in replacement for `fetch` used by SERVER-SIDE code
 * (getServerSideProps / getStaticProps / server API routes) when it calls this
 * application's own `/api/*` endpoints.
 *
 * It attaches a secret header (`x-internal-request: <INTERNAL_API_SECRET>`) so
 * that `middleware.ts` can tell an internal server-to-server render apart from
 * an external tool (Postman / curl). Browsers never send this header, and an
 * attacker cannot read a server-only env var, so external clients are rejected
 * with "Routes are only accessible by the organization." while SSR keeps working.
 *
 * IMPORTANT:
 *   - Only call this on the SERVER. `INTERNAL_API_SECRET` must NOT be prefixed
 *     with NEXT_PUBLIC_, or it would be exposed to the browser.
 *   - If `INTERNAL_API_SECRET` is unset, this behaves exactly like plain fetch,
 *     and the middleware gate stays disabled (fail-open) — nothing breaks.
 */
export function internalFetch(
  input: string | URL,
  init: RequestInit = {}
): Promise<Response> {
  const secret = process.env.INTERNAL_API_SECRET;
  const headers = new Headers(init.headers);
  if (secret) {
    headers.set('x-internal-request', secret);
  }
  return fetch(input, { ...init, headers });
}
