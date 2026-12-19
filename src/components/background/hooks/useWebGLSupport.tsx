import { useCallback } from "react"

export const useWebGLSupport = () => {
  return useCallback((): boolean => {
    if (typeof window === "undefined") return false
    try {
      const canvas = document.createElement("canvas")
      const gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl")

      if (!gl) return false

      if ("getExtension" in gl) {
        ;(gl as WebGLRenderingContext)
          .getExtension("WEBGL_lose_context")
          ?.loseContext()
      }

      return true
    } catch {
      return false
    }
  }, [])
}
