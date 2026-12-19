"use client"

import { useCallback, useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { ShaderErrorBoundary } from "./ShaderErrorBoundary"
import { useWebGLSupport } from "./hooks/useWebGLSupport"

const WaveShaderCanvas = dynamic(() => import("./WaveShaderCanvas"), {
  ssr: false,
})

export const WaveShaderBackground = () => {
  const [webglReady, setWebglReady] = useState(false)
  const [canvasVisible, setCanvasVisible] = useState(false)

  const hasWebGLSupport = useWebGLSupport()

  useEffect(() => {
    let cancelled = false

    const init = () => {
      if (!cancelled) {
        setWebglReady(hasWebGLSupport())
      }
    }

    if (
      typeof window !== "undefined" &&
      typeof window.requestIdleCallback === "function"
    ) {
      const idleId = window.requestIdleCallback(init, { timeout: 300 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(idleId)
      }
    }

    const timerId = setTimeout(init, 150)
    return () => {
      cancelled = true
      clearTimeout(timerId)
    }
  }, [hasWebGLSupport])

  const handleCreated = useCallback(() => {
    setCanvasVisible(true)
  }, [])

  if (!webglReady) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      data-testid="wave-shader-background"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full overflow-hidden transition-opacity duration-200"
      style={{ opacity: canvasVisible ? 1 : 0 }}
    >
      <ShaderErrorBoundary>
        <WaveShaderCanvas onCreated={handleCreated} />
      </ShaderErrorBoundary>
    </div>
  )
}
