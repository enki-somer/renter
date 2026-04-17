#include <flutter/runtime_effect.glsl>

// Uniform layout (slot indices):
//   0       uTime        — continuously increasing seconds
//   1, 2    uResolution  — widget size in logical pixels (vec2)
//   3,4,5   uColor0      — first gradient stop  (vec3 RGB 0..1)
//   6,7,8   uColor1      — middle gradient stop (vec3 RGB 0..1)
//   9,10,11 uColor2      — final gradient stop  (vec3 RGB 0..1)
uniform float uTime;
uniform vec2  uResolution;
uniform vec3  uColor0;
uniform vec3  uColor1;
uniform vec3  uColor2;

out vec4 fragColor;

// ── Noise helpers ─────────────────────────────────────────────────────────────
float hash(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 19.19);
    return fract(p.x * p.y);
}

float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
        mix(hash(i),             hash(i + vec2(1,0)), u.x),
        mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x),
        u.y
    );
}

// 4-octave FBM — unrolled so the loop bound is trivially constant
float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    v += a * vnoise(p);  p = p * 2.1 + vec2(1.7,  9.2); a *= 0.5;
    v += a * vnoise(p);  p = p * 2.1 + vec2(8.3,  2.8); a *= 0.5;
    v += a * vnoise(p);  p = p * 2.1 + vec2(5.1,  7.4); a *= 0.5;
    v += a * vnoise(p);
    return v;   // range ≈ [0, 0.94]
}

// ── Palette — blends through the three color uniforms ─────────────────────────
vec3 palette(float t) {
    t = clamp(t, 0.0, 1.0);
    return t < 0.5
        ? mix(uColor0, uColor1, t * 2.0)
        : mix(uColor1, uColor2, (t - 0.5) * 2.0);
}

// ── Main ──────────────────────────────────────────────────────────────────────
void main() {
    vec2 uv  = FlutterFragCoord().xy / uResolution;
    float tm = uTime * 0.18;

    // Domain warp layer 1
    vec2 q;
    q.x = fbm(uv + vec2(0.00, 0.00) + tm);
    q.y = fbm(uv + vec2(5.20, 1.30));

    // Domain warp layer 2
    vec2 r;
    r.x = fbm(uv + 1.6 * q + vec2(1.7, 9.2) + 0.15 * tm);
    r.y = fbm(uv + 1.6 * q + vec2(8.3, 2.8) + 0.13 * tm);

    // Final doubly-warped sample
    float f = fbm(uv + 2.2 * r + 0.04 * tm);
    f = f / 0.94;   // normalise to [0, 1]

    // Blend with a 114° directional gradient for depth
    float angle = radians(114.0);
    float grad  = dot(uv - 0.5, vec2(cos(angle), sin(angle))) * 0.6 + 0.5;
    float value = mix(f, grad, 0.25);

    // Subtle slow pulse
    value += 0.04 * sin(uTime * 0.35);
    value  = clamp(value, 0.0, 1.0);

    vec3 color = palette(value);

    // Soft edge vignette
    float vig = 1.0 - dot(uv - 0.5, uv - 0.5) * 0.55;
    color *= clamp(vig, 0.0, 1.0);

    fragColor = vec4(color, 1.0);
}
