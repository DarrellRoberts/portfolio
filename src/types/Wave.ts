import { MutableRefObject } from "react"

export type WaveSurfaceProps = {
  isDark: boolean
  reducedMotion: boolean
  timeRef: MutableRefObject<number>
}

export type HeroOverlayProps = {
  isDark: boolean
  timeRef: MutableRefObject<number>
}
