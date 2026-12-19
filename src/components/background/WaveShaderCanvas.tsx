import { DarkContext } from "@/context/DarkContext"
import { WAVE_CAMERA_FOV, WAVE_CAMERA_Z } from "@/utils/wave-utils/waveConfig"
import { Canvas } from "@react-three/fiber"
import { useContext, useEffect, useRef, useState } from "react"
import { HeroOverlayQuad } from "./HeroOverlayQuad"
import { WaveShaderQuad } from "./WaveShaderQuad"

type WaveShaderCanvasProps = {
  onCreated?: () => void
}

const WaveShaderCanvas = ({ onCreated }: WaveShaderCanvasProps) => {
  const { isDark } = useContext(DarkContext)
  const [reducedMotion, setReducedMotion] = useState(false)
  const timeRef = useRef(0)

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReducedMotion(mediaQuery.matches)

    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches)
    }

    mediaQuery.addEventListener("change", onChange)
    return () => {
      mediaQuery.removeEventListener("change", onChange)
    }
  }, [])

  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop="always"
      onCreated={onCreated}
      camera={{
        position: [0, 0, WAVE_CAMERA_Z],
        fov: WAVE_CAMERA_FOV,
        near: 0.1,
        far: 60,
      }}
      gl={{
        antialias: true,
        alpha: true,
        depth: true,
        stencil: false,
        powerPreference: "low-power",
      }}
      className="block h-full w-full"
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <WaveShaderQuad
        isDark={isDark}
        reducedMotion={reducedMotion}
        timeRef={timeRef}
      />
      <HeroOverlayQuad isDark={isDark} timeRef={timeRef} />
    </Canvas>
  )
}

export default WaveShaderCanvas
