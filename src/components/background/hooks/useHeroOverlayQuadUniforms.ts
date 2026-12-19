import { HeroWaveTarget } from "@/utils/wave-utils/waveConfig"
import { useFrame } from "@react-three/fiber"
import {
  Dispatch,
  MutableRefObject,
  SetStateAction,
  useEffect,
  useMemo,
} from "react"
import * as THREE from "three"

type Parameters = {
  isDark: boolean
  target: HeroWaveTarget | null
  texturesReady: boolean
  isDarkRef: MutableRefObject<boolean>
  rectDirtyRef: MutableRefObject<boolean>
  meshRef: MutableRefObject<THREE.Mesh | null>
  materialRef: MutableRefObject<THREE.ShaderMaterial | null>
  timeRef: MutableRefObject<number>
  setTexturesReady: Dispatch<SetStateAction<boolean>>
}

export const useHeroOverlayQuadUniforms = (uniformParameters: Parameters) => {
  const {
    isDark,
    target,
    texturesReady,
    isDarkRef,
    rectDirtyRef,
    meshRef,
    materialRef,
    timeRef,
    setTexturesReady,
  } = uniformParameters

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uTexDark: { value: null as THREE.Texture | null },
      uTexLight: { value: null as THREE.Texture | null },
      uThemeMix: { value: isDark ? 1 : 0 },
      uRect: { value: new THREE.Vector4(0, 0, 0, 0) },
      uViewportAspect: { value: 16 / 9 },
      uBoxAspect: { value: 1 / 0.7 },
      uTexAspectDark: { value: 1 / 0.7 },
      uTexAspectLight: { value: 1 / 0.7 },
      uDistortionScale: { value: 1 },
    }),
    [],
  )

  useEffect(() => {
    if (!target || texturesReady) return

    let cancelled = false
    const loader = new THREE.TextureLoader()
    let loadedCount = 0
    const loadedTextures: THREE.Texture[] = []

    const configureTexture = (tex: THREE.Texture) => {
      tex.colorSpace = THREE.SRGBColorSpace
      tex.wrapS = THREE.ClampToEdgeWrapping
      tex.wrapT = THREE.ClampToEdgeWrapping
      tex.minFilter = THREE.LinearMipmapLinearFilter
      tex.magFilter = THREE.LinearFilter
      tex.generateMipmaps = true
      tex.needsUpdate = true
    }

    const markLoaded = () => {
      loadedCount += 1
      if (loadedCount === 2 && !cancelled) {
        uniforms.uThemeMix.value = isDarkRef.current ? 1 : 0
        rectDirtyRef.current = true
        setTexturesReady(true)
      }
    }

    loader.load("/hero-light.webp", (tex) => {
      if (cancelled) {
        tex.dispose()
        return
      }
      configureTexture(tex)
      loadedTextures.push(tex)
      uniforms.uTexDark.value = tex
      if (tex.image?.width && tex.image?.height) {
        uniforms.uTexAspectDark.value = tex.image.width / tex.image.height
      }
      markLoaded()
    })

    loader.load("/hero-dark.webp", (tex) => {
      if (cancelled) {
        tex.dispose()
        return
      }
      configureTexture(tex)
      loadedTextures.push(tex)
      uniforms.uTexLight.value = tex
      if (tex.image?.width && tex.image?.height) {
        uniforms.uTexAspectLight.value = tex.image.width / tex.image.height
      }
      markLoaded()
    })

    return () => {
      cancelled = true
      if (loadedCount < 2) {
        loadedTextures.forEach((tex) => tex.dispose())
      }
    }
  }, [target, texturesReady, uniforms])

  useEffect(() => {
    const nextMix = isDark ? 1 : 0
    uniforms.uThemeMix.value = nextMix
    if (materialRef.current?.uniforms?.uThemeMix) {
      materialRef.current.uniforms.uThemeMix.value = nextMix
    }
  }, [isDark, uniforms, materialRef])

  useFrame(() => {
    const mesh = meshRef.current
    const material = materialRef.current
    if (!mesh || !material || !target || !texturesReady) return

    if (rectDirtyRef.current) {
      rectDirtyRef.current = false
      const rect = target.element.getBoundingClientRect()
      const vw = Math.max(window.innerWidth, 1)
      const vh = Math.max(window.innerHeight, 1)

      const isVisible =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < vh &&
        rect.right > 0 &&
        rect.left < vw

      mesh.visible = isVisible

      if (isVisible) {
        material.uniforms.uRect.value.set(
          rect.left / vw,
          rect.top / vh,
          rect.width / vw,
          rect.height / vh,
        )
        material.uniforms.uViewportAspect.value = vw / vh
        material.uniforms.uBoxAspect.value = rect.width / rect.height
        material.uniforms.uDistortionScale.value = Math.min(
          1,
          Math.max(0.4, 360 / Math.max(rect.width, 1)),
        )
      }
    }

    if (!mesh.visible) return

    material.uniforms.uTime.value = timeRef.current
    material.uniforms.uThemeMix.value = isDarkRef.current ? 1 : 0
  })

  return uniforms
}
