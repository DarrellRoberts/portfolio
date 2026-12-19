"use client"

import React, { useEffect, useState } from "react"
import dynamic from "next/dynamic"
import { ShaderErrorBoundary } from "./ShaderErrorBoundary"
import { useWebGLSupport } from "./hooks/useWebGLSupport"

const WaveShaderCanvas = dynamic(() => import("./WaveShaderCanvas"), {
  ssr: false,
})

export const WaveShaderBackground = () => {
  const [webglReady, setWebglReady] = useState(false)

  const hasWebGLSupport = useWebGLSupport()

  useEffect(() => {
    setWebglReady(hasWebGLSupport())
  }, [])

  if (!webglReady) {
    return null
  }

  return (
    <div
      aria-hidden="true"
      data-testid="wave-shader-background"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full overflow-hidden"
    >
      <ShaderErrorBoundary>
        <WaveShaderCanvas />
      </ShaderErrorBoundary>
    </div>
  )
}
