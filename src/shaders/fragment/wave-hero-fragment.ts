import {
  COS_TILT,
  TAN_HALF_FOV,
  TAN_TILT,
  WAVE_CAMERA_Z,
} from "@/utils/wave-utils/waveConfig"
import { WAVE_FUNCTION_GLSL } from "../wave-function"

export const HERO_FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform sampler2D uTexDark;
  uniform sampler2D uTexLight;
  uniform float uThemeMix;
  uniform vec4 uRect;
  uniform float uViewportAspect;
  uniform float uBoxAspect;
  uniform float uTexAspectDark;
  uniform float uTexAspectLight;

  varying vec2 vUv;

  ${WAVE_FUNCTION_GLSL}

  vec2 projectToWavePlane(vec2 uv) {
    float screenX = uRect.x + uv.x * uRect.z;
    float screenY = uRect.y + (1.0 - uv.y) * uRect.w;

    float ndcX = screenX * 2.0 - 1.0;
    float ndcY = 1.0 - screenY * 2.0;

    float dirX = ndcX * ${TAN_HALF_FOV.toFixed(6)} * uViewportAspect;
    float dirY = ndcY * ${TAN_HALF_FOV.toFixed(6)};

    float denom = max(1.0 + dirY * (${TAN_TILT.toFixed(6)}), 0.2);
    float s = ${WAVE_CAMERA_Z.toFixed(4)} / denom;

    return vec2(s * dirX, (s * dirY) / ${COS_TILT.toFixed(6)});
  }

  vec2 containUv(vec2 uv, float boxAspect, float texAspect) {
    if (boxAspect > texAspect) {
      float scaleX = boxAspect / max(texAspect, 0.001);
      return vec2((uv.x - 0.5) * scaleX + 0.5, uv.y);
    }
    float scaleY = texAspect / max(boxAspect, 0.001);
    return vec2(uv.x, (uv.y - 0.5) * scaleY + 0.5);
  }

  vec4 sampleContained(sampler2D tex, vec2 uv) {
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
      return vec4(0.0);
    }
    return texture2D(tex, uv);
  }

  void main() {
    vec2 planePos = projectToWavePlane(vUv);

    // Single-pass exact analytical height + slope synced 1:1 with the background waves
    vec3 hs = waveHeightAndSlope(planePos, uTime);
    vec2 waveOffset = vec2(hs.y * 0.015, hs.z * 0.015 - hs.x * 0.024);

    vec2 uvDark = containUv(vUv, uBoxAspect, uTexAspectDark) + waveOffset;
    vec2 uvLight = containUv(vUv, uBoxAspect, uTexAspectLight) + waveOffset;

    vec4 colDark = sampleContained(uTexDark, uvDark);
    vec4 colLight = sampleContained(uTexLight, uvLight);

    vec3 rgbDark = colDark.rgb * colDark.a;
    vec3 rgbLight = colLight.rgb * colLight.a;

    float alpha = mix(colLight.a, colDark.a, uThemeMix);
    if (alpha < 0.002) {
      discard;
    }

    vec3 rgb = mix(rgbLight, rgbDark, uThemeMix) / alpha;

    // Whisper-soft light catch as a wave crest sweeps across the graphic
    float crestLift = smoothstep(-0.15, 0.34, hs.x) * 0.07;
    rgb = mix(rgb, rgb * (1.0 + crestLift), alpha);

    gl_FragColor = vec4(rgb, alpha);
    #include <colorspace_fragment>
  }
`
