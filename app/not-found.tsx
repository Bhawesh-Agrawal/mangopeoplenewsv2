import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-20 text-center"
      style={{ color: "var(--text-primary)" }}
    >
      <h1
        className="text-6xl sm:text-7xl font-black tracking-tight mb-4"
        style={{ color: "var(--text-muted)", opacity: 0.3 }}
      >
        404
      </h1>
      <h2
        className="text-xl sm:text-2xl font-bold mb-2"
        style={{ color: "var(--text-primary)" }}
      >
        Page not found
      </h2>
      <p
        className="text-sm max-w-md mb-8"
        style={{ color: "var(--text-muted)" }}
      >
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-85"
        style={{ background: "var(--accent)", color: "#fff" }}
      >
        Go home
      </Link>
    </div>
  )
}
