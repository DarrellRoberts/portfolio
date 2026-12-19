"use client"

import { useRef } from "react"
import { useThree } from "@react-three/fiber"
import * as THREE from "three"
import { PLANE_TILT_X } from "@/utils/wave-utils/waveConfig"
import { WaveSurfaceProps } from "@/types/Wave"
import { useWaveUniforms } from "./hooks/useWaveUniforms"
import { VERTEX_SHADER } from "@/shaders/vertex/wave-main-vertex"
import { FRAGMENT_SHADER } from "@/shaders/fragment/wave-main-fragment"

export const WaveShaderQuad = ({
  isDark,
  reducedMotion,
  timeRef,
}: WaveSurfaceProps) => {
  const materialRef = useRef<THREE.ShaderMaterial | null>(null)

  const uniformParameters = {
    isDark,
    reducedMotion,
    materialRef,
    timeRef,
  }

  const uniforms = useWaveUniforms(uniformParameters)
  const isMobileViewport = useThree((state) => state.size.width < 850)
  const segments = isMobileViewport ? 80 : 160

  return (
    <mesh rotation={[PLANE_TILT_X, 0, 0]} frustumCulled={false} renderOrder={0}>
      <planeGeometry args={[1, 1, segments, segments]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
      />
    </mesh>
  )
}
