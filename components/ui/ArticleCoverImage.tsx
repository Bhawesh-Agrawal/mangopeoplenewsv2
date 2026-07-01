"use client"

import Image from "next/image"
import { cloudinaryCropUrl } from "@/lib/utils"
import type { CoverCrop } from "@/lib/types"

interface Props {
  src: string
  alt: string
  crop?: CoverCrop | null
  cloudW?: number
  cloudH?: number
  priority?: boolean
  sizes?: string
  className?: string
  style?: React.CSSProperties
  noHover?: boolean
}

/**
 * Article cover image with no cropping, ever.
 * - object-contain: the full image is always visible, no pixels cut off.
 * - Blurred background fill for letterbox bars on non-16:9 images.
 * - Cloudinary: c_limit (no crop/upscale) + f_auto + q_auto.
 */
export default function ArticleCoverImage({
  src,
  alt,
  crop,
  cloudW = 1280,
  cloudH = 720,
  priority,
  sizes,
  className = "",
  style,
  noHover = false,
}: Props) {
  const imgSrc = cloudinaryCropUrl(src, crop, cloudW, cloudH)
  const bgSrc  = cloudinaryCropUrl(src, null, 200, 112)

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ aspectRatio: "16 / 9", ...style }}
    >
      <div
        aria-hidden="true"
        style={{
          position:           "absolute",
          inset:              "-8%",
          backgroundImage:    `url(${bgSrc})`,
          backgroundSize:     "cover",
          backgroundPosition: "center",
          filter:             "blur(22px) brightness(0.4) saturate(0.65)",
        }}
      />
      <Image
        src={imgSrc}
        alt={alt}
        width={cloudW}
        height={cloudH}
        unoptimized
        priority={priority}
        sizes={sizes}
        draggable={false}
        style={{ position: "relative", zIndex: 1 }}
        className={`w-full h-full object-contain transition-transform duration-500${noHover ? "" : " group-hover:scale-[1.02]"}`}
      />
    </div>
  )
}
