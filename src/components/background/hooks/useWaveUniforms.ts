import {
  getPlaneWidth,
  PLANE_HEIGHT,
  PLANE_TILT_X,
} from "@/utils/wave-utils/waveConfig"
import { useFrame, useThree } from "@react-three/fiber"
import { MutableRefObject, useEffect, useMemo } from "react"
import * as THREE from "three"

const THEME_PALETTES = {
  dark: {
    base: new THREE.Color("#081c3f"),
    trough: new THREE.Color("#041129"),
    crest: new THREE.Color("#0f2d5e"),
    highlight: new THREE.Color("#1b4382"),
    highlightStrength: 0.55,
  },
  light: {
    base: new THREE.Color("#e2d4bb"),
    trough: new THREE.Color("#d0be9f"),
    crest: new THREE.Color("#ede3d0"),
    highlight: new THREE.Color("#f7f0e3"),
    highlightStrength: 0.55,
  },
} as const

type Parameters = {
  isDark: boolean
  reducedMotion: boolean
  timeRef: MutableRefObject<number>
  materialRef: MutableRefObject<THREE.ShaderMaterial | null>
}

export const useWaveUniforms = (uniformParameters: Parameters) => {
  const { isDark, reducedMotion, timeRef, materialRef } = uniformParameters
  const { size } = useThree()

  const normalRot = useMemo(() => {
    const rotMat4 = new THREE.Matrix4().makeRotationX(PLANE_TILT_X)
    return new THREE.Matrix3().setFromMatrix4(rotMat4)
  }, [])

  const uniforms = useMemo(() => {
    const initial = isDark ? THEME_PALETTES.dark : THEME_PALETTES.light
    return {
      uTime: { value: 0 },
      uPlaneSize: {
        value: new THREE.Vector2(
          getPlaneWidth(size.width || 1, size.height || 1),
          PLANE_HEIGHT,
        ),
      },
      uColorBase: { value: initial.base.clone() },
      uColorTrough: { value: initial.trough.clone() },
      uColorCrest: { value: initial.crest.clone() },
      uColorHighlight: { value: initial.highlight.clone() },
      uHighlightStrength: { value: initial.highlightStrength },
      uNormalRot: { value: normalRot },
    }
  }, [])

  useEffect(() => {
    uniforms.uPlaneSize.value.set(
      getPlaneWidth(size.width, size.height),
      PLANE_HEIGHT,
    )
  }, [size.width, size.height, uniforms])

  useEffect(() => {
    const target = isDark ? THEME_PALETTES.dark : THEME_PALETTES.light
    const applyPalette = (u: typeof uniforms) => {
      u.uColorBase.value.copy(target.base)
      u.uColorTrough.value.copy(target.trough)
      u.uColorCrest.value.copy(target.crest)
      u.uColorHighlight.value.copy(target.highlight)
      u.uHighlightStrength.value = target.highlightStrength
    }

    applyPalette(uniforms)
    if (materialRef.current?.uniforms) {
      applyPalette(materialRef.current.uniforms as typeof uniforms)
    }
  }, [isDark, uniforms, materialRef])

  useFrame((_, delta) => {
    const material = materialRef.current
    if (!material) return

    const clampedDelta = Math.min(delta, 0.1)
    const speedScale = reducedMotion ? 0.12 : 0.45
    const nextTime = material.uniforms.uTime.value + clampedDelta * speedScale
    material.uniforms.uTime.value = nextTime
    timeRef.current = nextTime

    const target = isDark ? THEME_PALETTES.dark : THEME_PALETTES.light
    material.uniforms.uColorBase.value.copy(target.base)
    material.uniforms.uColorTrough.value.copy(target.trough)
    material.uniforms.uColorCrest.value.copy(target.crest)
    material.uniforms.uColorHighlight.value.copy(target.highlight)
    material.uniforms.uHighlightStrength.value = target.highlightStrength
  })

  return uniforms
}
