export const WAVE_FUNCTION_GLSL = /* glsl */ `
  float waveElevation(vec2 p, float t) {
    float bend =
      sin(p.x * 0.42 + t * 0.42) * 0.42 +
      cos(p.x * 0.24 - t * 0.28) * 0.30;
    float y = p.y + bend;

    float phase1 = y * 4.2 + p.x * 0.50 - t * 1.50;
    float w1 = sin(phase1) + 0.24 * sin(2.0 * phase1 - 0.35);

    float phase2 = y * 3.1 - p.x * 1.35 - t * 1.18 + 1.3;
    float w2 = sin(phase2);

    float phase3 = p.x * 2.15 + y * 1.95 + t * 1.62 + 2.4;
    float w3 = sin(phase3);

    float phase4 = y * 6.8 + p.x * 2.6 - t * 2.15;
    float w4 = sin(phase4);

    return w1 * 0.165 + w2 * 0.10 + w3 * 0.065 + w4 * 0.032;
  }

  // Returns vec3(elevation, dElevation/dx, dElevation/dy) in a single pass
  vec3 waveHeightAndSlope(vec2 p, float t) {
    float bx1 = p.x * 0.42 + t * 0.42;
    float bx2 = p.x * 0.24 - t * 0.28;
    float bend = sin(bx1) * 0.42 + cos(bx2) * 0.30;
    float dbendDx = cos(bx1) * 0.1764 - sin(bx2) * 0.072;
    float y = p.y + bend;

    float phase1 = y * 4.2 + p.x * 0.50 - t * 1.50;
    float w1 = sin(phase1) + 0.24 * sin(2.0 * phase1 - 0.35);
    float dw1 = cos(phase1) + 0.48 * cos(2.0 * phase1 - 0.35);

    float phase2 = y * 3.1 - p.x * 1.35 - t * 1.18 + 1.3;
    float w2 = sin(phase2);
    float dw2 = cos(phase2);

    float phase3 = p.x * 2.15 + y * 1.95 + t * 1.62 + 2.4;
    float w3 = sin(phase3);
    float dw3 = cos(phase3);

    float phase4 = y * 6.8 + p.x * 2.6 - t * 2.15;
    float w4 = sin(phase4);
    float dw4 = cos(phase4);

    float h = w1 * 0.165 + w2 * 0.10 + w3 * 0.065 + w4 * 0.032;
    float dhDy = dw1 * 0.693 + dw2 * 0.310 + dw3 * 0.12675 + dw4 * 0.2176;
    float dhDx =
      dhDy * dbendDx +
      dw1 * 0.0825 -
      dw2 * 0.135 +
      dw3 * 0.13975 +
      dw4 * 0.0832;

    return vec3(h, dhDx, dhDy);
  }
`
