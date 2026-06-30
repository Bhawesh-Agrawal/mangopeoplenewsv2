"use client"

import Image from "next/image"

import { cloudinaryCropUrl } from "@/lib/utils"
import { applyCropStyle } from "@/lib/crop"
import type { HeroPin, CategoryPin } from "@/lib/api/adminHome"
import type { Category } from "@/lib/types"

interface HomepagePreviewProps {
  heroPins: HeroPin[]
  categories: Category[]
  categoryPins: CategoryPin[]
  activeTab: "hero" | "category"
}

function MiniArticleCard({ title, coverImage, coverCrop, isMain = false }: {
  title: string; coverImage: string | null; coverCrop?: any; isMain?: boolean
}) {
  const crop = coverCrop ?? null
  return (
    <div className="flex items-center gap-2 py-1.5" style={{ borderBottom: "1px solid var(--border-muted)" }}>
      <div
        className="rounded overflow-hidden flex-shrink-0"
        style={{
          width: isMain ? 48 : 32,
          height: isMain ? 27 : 18,
          ...applyCropStyle(crop).container,
        }}
      >
        {coverImage ? (
          <Image src={cloudinaryCropUrl(coverImage, crop, isMain ? 96 : 64, isMain ? 54 : 36)} alt=""
            className="w-full h-full object-cover" style={applyCropStyle(crop).img}
            width={isMain ? 96 : 64} height={isMain ? 54 : 36} unoptimized sizes="96px" />
        ) : (
          <div className="w-full h-full" style={{ background: "var(--bg-subtle)" }} />
        )}
      </div>
      <p className="text-[9px] font-semibold leading-tight truncate" style={{ color: isMain ? "var(--text-primary)" : "var(--text-secondary)" }}>
        {title}
      </p>
    </div>
  )
}

export default function HomepagePreview({ heroPins, categories, categoryPins, activeTab }: HomepagePreviewProps) {
  const pinsByCategory = new Map<string, CategoryPin[]>()
  for (const pin of categoryPins) {
    const existing = pinsByCategory.get(pin.category_id) || []
    existing.push(pin)
    pinsByCategory.set(pin.category_id, existing)
  }

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{ background: "var(--bg-surface)", border: "1px solid var(--border)" }}
    >
      <div className="px-3 py-2.5" style={{ borderBottom: "1px solid var(--border)" }}>
        <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
          Live Preview
        </p>
      </div>

      <div className="p-3 space-y-3 max-h-[600px] overflow-y-auto">
        {activeTab === "hero" && (
          <>
            <div className="space-y-1">
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Breaking Bar
              </p>
              <div className="h-1.5 rounded-full" style={{ background: "var(--border)" }} />
            </div>

            {heroPins.length > 0 && (
              <div className="space-y-1">
                <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                  Hero Section
                </p>
                <div
                  className="rounded-lg p-2"
                  style={{ border: "1px solid var(--border)" }}
                >
                  <p className="text-[8px] font-bold mb-1" style={{ color: "var(--text-muted)" }}>
                    Main Story
                  </p>
                  <MiniArticleCard
                    title={heroPins[0].title}
                    coverImage={heroPins[0].cover_image}
                    coverCrop={heroPins[0].cover_crop}
                    isMain
                  />
                </div>

                {heroPins.length > 1 && (
                  <div
                    className="rounded-lg p-2"
                    style={{ border: "1px solid var(--border)" }}
                  >
                    <p className="text-[8px] font-bold mb-1" style={{ color: "var(--text-muted)" }}>
                      Top Stories Sidebar
                    </p>
                    {heroPins.slice(1, 9).map(pin => (
                      <MiniArticleCard
                        key={pin.id}
                        title={pin.title}
                        coverImage={pin.cover_image}
                        coverCrop={pin.cover_crop}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Top Stories
              </p>
              <div className="grid grid-cols-3 gap-1">
                {[1, 2, 3].map(n => (
                  <div key={n} className="h-6 rounded" style={{ background: "var(--border)" }} />
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "category" && (
          <>
            <div className="space-y-1">
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Hero Section
              </p>
              <div className="grid grid-cols-3 gap-1">
                <div className="h-10 rounded" style={{ background: "var(--border)" }} />
                <div className="col-span-2 space-y-1">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="h-2.5 rounded" style={{ background: "var(--border)" }} />
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--accent)" }}>
                Category Sections
              </p>
              {categories.map(cat => {
                const pins = pinsByCategory.get(cat.id) || []
                return (
                  <div key={cat.id} className="rounded-lg p-2" style={{ border: "1px solid var(--border)" }}>
                    <div className="flex items-center gap-1.5 mb-1">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ background: cat.color }} />
                      <p className="text-[8px] font-bold" style={{ color: "var(--text-primary)" }}>
                        {cat.name}
                      </p>
                      {pins.length > 0 && (
                        <span className="text-[7px] px-1 py-0.5 rounded" style={{ background: cat.color + "20", color: cat.color }}>
                          {pins.length} pinned
                        </span>
                      )}
                    </div>
                    {pins.length > 0 ? (
                      pins.slice(0, 2).map(pin => (
                        <MiniArticleCard key={pin.id} title={pin.title} coverImage={pin.cover_image} coverCrop={pin.cover_crop} />
                      ))
                    ) : (
                      <div className="h-4 rounded" style={{ background: "var(--border)", opacity: 0.5 }} />
                    )}
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
