import { WAVE_FUNCTION_GLSL } from "../wave-function"

export const FRAGMENT_SHADER = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform vec3 uColorBase;
  uniform vec3 uColorTrough;
  uniform vec3 uColorCrest;
  uniform vec3 uColorHighlight;
  uniform float uHighlightStrength;
  uniform mat3 uNormalRot;

  varying vec2 vPlanePos;
  varying vec3 vWorldPos;
  varying float vElevation;

  ${WAVE_FUNCTION_GLSL}

  void main() {
    // Exact analytical 3D normal in a single pass
    vec3 hs = waveHeightAndSlope(vPlanePos, uTime);
    vec3 localNormal = normalize(vec3(-hs.y, -hs.z, 1.0));
    vec3 N = normalize(uNormalRot * localNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Centered top-down directional light so shading is balanced across the whole screen
    vec3 keyLight = normalize(vec3(0.08, 0.86, 0.50));
    float slopeLit = clamp(dot(N, keyLight), 0.0, 1.0);
    float halfLambert = clamp(dot(N, keyLight) * 0.5 + 0.5, 0.0, 1.0);

    // Combine 3D slope lighting with physical elevation for clear sculptural troughs & crests
    float elev = smoothstep(-0.32, 0.32, vElevation);
    float shade = clamp(halfLambert * 0.68 + elev * 0.32, 0.0, 1.0);

    // Pure monochromatic shades of the background color
    vec3 color = mix(uColorTrough, uColorBase, smoothstep(0.14, 0.52, shade));
    color = mix(color, uColorCrest, smoothstep(0.48, 0.90, shade));

    // Focused 3D specular ridge sheen along moving wave crests (same hue, lighter shade)
    vec3 H = normalize(keyLight + V);
    float spec = pow(max(dot(N, H), 0.0), 26.0) * smoothstep(0.15, 0.95, slopeLit);
    color = mix(color, uColorHighlight, spec * uHighlightStrength);

    // Subtle distance softening at the far top edge while keeping waves clearly visible
    float distFade = smoothstep(-7.2, 2.5, vWorldPos.z);
    color = mix(mix(uColorBase, color, 0.72), color, distFade);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`
