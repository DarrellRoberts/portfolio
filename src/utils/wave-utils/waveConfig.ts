export const WAVE_PLANE_TILT_X = -0.78
export const WAVE_CAMERA_Z = 10
export const WAVE_CAMERA_FOV = 40

export type HeroWaveTarget = {
  element: HTMLDivElement
  onReady: () => void
}

type HeroTargetListener = (target: HeroWaveTarget | null) => void

let currentHeroTarget: HeroWaveTarget | null = null
const heroTargetListeners = new Set<HeroTargetListener>()

export function getHeroWaveTarget(): HeroWaveTarget | null {
  return currentHeroTarget
}

export function registerHeroWaveTarget(target: HeroWaveTarget): () => void {
  currentHeroTarget = target
  heroTargetListeners.forEach((listener) => listener(currentHeroTarget))

  return () => {
    if (currentHeroTarget === target) {
      currentHeroTarget = null
      heroTargetListeners.forEach((listener) => listener(null))
    }
  }
}

export function subscribeHeroWaveTarget(
  listener: HeroTargetListener,
): () => void {
  heroTargetListeners.add(listener)
  return () => {
    heroTargetListeners.delete(listener)
  }
}

export const TAN_HALF_FOV = Math.tan((WAVE_CAMERA_FOV * Math.PI) / 360)
export const COS_TILT = Math.cos(WAVE_PLANE_TILT_X)
export const TAN_TILT = Math.tan(WAVE_PLANE_TILT_X)

export const PLANE_TILT_X = WAVE_PLANE_TILT_X
export const PLANE_HEIGHT = 22

export const getPlaneWidth = (width: number, height: number) => {
  const aspect = width / Math.max(height, 1)
  return Math.max(22, 16 * aspect)
}
