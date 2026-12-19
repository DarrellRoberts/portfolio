import { WAVE_FUNCTION_GLSL } from "../wave-function"

export const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPlaneSize;

  varying vec2 vPlanePos;
  varying vec3 vWorldPos;
  varying float vElevation;

  ${WAVE_FUNCTION_GLSL}

  void main() {
    vec2 planePos = position.xy * uPlaneSize;
    float elevation = waveElevation(planePos, uTime);

    vec3 displaced = vec3(planePos.x, planePos.y, elevation);
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);

    vPlanePos = planePos;
    vWorldPos = worldPosition.xyz;
    vElevation = elevation;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`
