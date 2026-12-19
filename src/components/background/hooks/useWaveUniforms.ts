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

  useFrame((_, delta) => {
    const material = materialRef.current
    if (!material) return

    const clampedDelta = Math.min(delta, 0.1)
    const speedScale = reducedMotion ? 0.12 : 0.45
    const nextTime = material.uniforms.uTime.value + clampedDelta * speedScale
    material.uniforms.uTime.value = nextTime
    timeRef.current = nextTime

    const target = isDark ? THEME_PALETTES.dark : THEME_PALETTES.light
    const blend = 1 - Math.exp(-clampedDelta * 4.5)

    material.uniforms.uColorBase.value.lerp(target.base, blend)
    material.uniforms.uColorTrough.value.lerp(target.trough, blend)
    material.uniforms.uColorCrest.value.lerp(target.crest, blend)
    material.uniforms.uColorHighlight.value.lerp(target.highlight, blend)
    material.uniforms.uHighlightStrength.value = THREE.MathUtils.lerp(
      material.uniforms.uHighlightStrength.value,
      target.highlightStrength,
      blend,
    )
  })

  return uniforms
}
