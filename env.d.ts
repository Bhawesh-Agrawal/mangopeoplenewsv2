declare namespace NodeJS {
  interface ProcessEnv {
    /** URL of the backend API (includes /api/v1 path) */
    BACKEND_API_URL: string

    /** Google OAuth client ID (public, used on client-side) */
    NEXT_PUBLIC_GOOGLE_CLIENT_ID?: string

    /** Cloudflare Turnstile site key (public, used on client-side) */
    NEXT_PUBLIC_TURNSTILE_SITE_KEY?: string
  }
}
