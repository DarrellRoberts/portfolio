export const HERO_VERTEX_SHADER = /* glsl */ `
  uniform vec4 uRect; // (left/vw, top/vh, width/vw, height/vh)
  varying vec2 vUv;

  void main() {
    vUv = uv;
    float screenX = uRect.x + uv.x * uRect.z;
    float screenY = uRect.y + (1.0 - uv.y) * uRect.w;

    float ndcX = screenX * 2.0 - 1.0;
    float ndcY = 1.0 - screenY * 2.0;

    gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
  }
`
