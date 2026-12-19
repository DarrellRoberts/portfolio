import { HERO_FRAGMENT_SHADER } from "@/shaders/fragment/wave-hero-fragment"
import { HERO_VERTEX_SHADER } from "@/shaders/vertex/wave-hero-vertex"
import {
  getHeroWaveTarget,
  HeroWaveTarget,
  subscribeHeroWaveTarget,
} from "@/utils/wave-utils/waveConfig"
import { useEffect, useRef, useState } from "react"
import { useHeroOverlayQuadUniforms } from "./hooks/useHeroOverlayQuadUniforms"
import * as THREE from "three"
import { HeroOverlayProps } from "@/types/Wave"

export const HeroOverlayQuad = ({ isDark, timeRef }: HeroOverlayProps) => {
  const [target, setTarget] = useState<HeroWaveTarget | null>(() =>
    getHeroWaveTarget(),
  )
  const [texturesReady, setTexturesReady] = useState(false)
  const meshRef = useRef<THREE.Mesh | null>(null)
  const materialRef = useRef<THREE.ShaderMaterial | null>(null)
  const isDarkRef = useRef<boolean>(isDark)
  const rectDirtyRef = useRef(true)

  const uniformParameters = {
    isDark,
    target,
    texturesReady,
    isDarkRef,
    rectDirtyRef,
    meshRef,
    materialRef,
    timeRef,
    setTexturesReady,
  }
  const uniforms = useHeroOverlayQuadUniforms(uniformParameters)

  useEffect(() => {
    isDarkRef.current = isDark
  }, [isDark])

  useEffect(() => {
    setTarget(getHeroWaveTarget())
    return subscribeHeroWaveTarget((nextTarget) => {
      rectDirtyRef.current = true
      setTarget(nextTarget)
    })
  }, [])

  useEffect(() => {
    return () => {
      uniforms.uTexDark.value?.dispose()
      uniforms.uTexLight.value?.dispose()
    }
  }, [uniforms])

  useEffect(() => {
    if (target && texturesReady) {
      rectDirtyRef.current = true
      target.onReady()
    }
  }, [target, texturesReady])

  useEffect(() => {
    if (!target) return

    const markDirty = () => {
      rectDirtyRef.current = true
    }

    markDirty()
    window.addEventListener("scroll", markDirty, { passive: true })
    window.addEventListener("resize", markDirty, { passive: true })

    let resizeObserver: ResizeObserver | null = null
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(markDirty)
      resizeObserver.observe(target.element)
    }

    return () => {
      window.removeEventListener("scroll", markDirty)
      window.removeEventListener("resize", markDirty)
      resizeObserver?.disconnect()
    }
  }, [target])

  if (!target || !texturesReady) {
    return null
  }

  return (
    <mesh ref={meshRef} frustumCulled={false} renderOrder={1}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={HERO_VERTEX_SHADER}
        fragmentShader={HERO_FRAGMENT_SHADER}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        depthTest={false}
      />
    </mesh>
  )
}
