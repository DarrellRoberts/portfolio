"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { registerHeroWaveTarget } from "@/utils/wave-utils/waveConfig"

type HeroWaveImageProps = {
  isDark: boolean
}

export const HeroWaveImage = ({ isDark }: HeroWaveImageProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [canvasReady, setCanvasReady] = useState(false)

  useEffect(() => {
    const element = containerRef.current
    if (!element) return

    return registerHeroWaveTarget({
      element,
      onReady: () => setCanvasReady(true),
    })
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-200 max-md:w-full aspect-[1/0.7] max-xl:aspect-[1/0.5] max-md:aspect-auto relative"
    >
      <Image
        data-testid="hero-image-dark"
        src="/hero-light.webp"
        fill
        alt="darrell_roberts"
        preload
        style={{
          opacity: canvasReady ? "0" : isDark ? "1" : "0",
          zIndex: isDark ? "10" : "0",
        }}
        className="object-contain"
        sizes="(max-width: 850px) 100vw, 1600px"
      />
      <Image
        data-testid="hero-image-light"
        src="/hero-dark.webp"
        fill
        alt="darrell_roberts"
        preload
        style={{
          opacity: canvasReady ? "0" : isDark ? "0" : "1",
        }}
        className="object-contain"
        sizes="(max-width: 850px) 100vw, 1600px"
      />
    </div>
  )
}
