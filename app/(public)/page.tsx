import type { Metadata } from "next"
import { apiFetch } from "@/lib/api/server"
import type { HomeData } from "@/lib/types"
import { cloudinaryCropUrl } from "@/lib/utils"
import HomeClient from "@/components/home/HomeClient"

export const revalidate = 300

export const metadata: Metadata = {
  title: "Mango People News — News for Every Indian",
  description:
    "India's financial and business news platform. Markets, economy, policy and more — daily coverage for every Indian.",
  alternates: {
    canonical: '/',
  },
}

async function getHomeData() {
  try {
    const res = await apiFetch<HomeData>("/home", { revalidate })
    return res.data ?? null
  } catch {
    return null
  }
}

function HomeSkeleton() {
  return (
    <div className="page-container py-16 space-y-8">
      <div className="skeleton h-10 w-48 rounded" />
      <div className="skeleton h-72 rounded-3xl" />
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="skeleton h-64 rounded-3xl" />
        ))}
      </div>
    </div>
  )
}

export default async function HomePage() {
  const data = await getHomeData()

  if (!data) {
    return (
      <div className="page-container py-16 text-center">
        <p className="text-lg font-semibold">Unable to load homepage content.</p>
        <p className="text-sm text-muted">Please refresh the page or try again later.</p>
      </div>
    )
  }

  const heroImage = data.hero?.[0]?.cover_image
  const heroCrop = data.hero?.[0]?.cover_crop ?? null
  const heroPreloadUrl = heroImage ? cloudinaryCropUrl(heroImage, heroCrop, 1280, 720) : null

  return (
    <>
      {heroPreloadUrl && (
        <link rel="preload" as="image" href={heroPreloadUrl} fetchPriority="high" />
      )}
      <HomeClient data={data} />
    </>
  )
}
