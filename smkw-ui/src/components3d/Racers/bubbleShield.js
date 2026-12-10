import { AdditiveBlending, Color, EdgesGeometry, IcosahedronGeometry, LineBasicMaterial, MeshStandardMaterial, SphereGeometry } from 'three'

// Bulle de protection (objet Bulle) : coque irisée dont le bord brille plus que le centre (effet
// de lentille), teinte qui glisse du cyan au rose avec le temps, et treillis de facettes
// lumineux qui tourne à l'intérieur. Créée une fois, partagée par tous les karts ; le temps
// (uniform) est avancé par KartEffects.
export const BUBBLE_TIME = { value: 0 }

const SHELL_GLSL = /* glsl */ `
uniform float uBubbleTime;
vec3 bubbleTint(vec3 normal, vec3 view) {
  float rim = pow(1.0 - abs(dot(normalize(normal), normalize(view))), 2.2);
  vec3 a = vec3(0.45, 0.95, 1.0);
  vec3 b = vec3(1.0, 0.55, 0.95);
  vec3 tint = mix(a, b, 0.5 + 0.5 * sin(uBubbleTime * 1.6 + rim * 6.0));
  return tint * (0.25 + rim * 1.6);
}
`

function shellMaterial() {
  const material = new MeshStandardMaterial({ color: '#bff4ff', transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.1, depthWrite: false, emissive: new Color('#000000') })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBubbleTime = BUBBLE_TIME
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${SHELL_GLSL}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += bubbleTint(vNormal, vViewPosition);')
  }
  material.customProgramCacheKey = () => 'bubble-shell'
  return material
}

export const BUBBLE_SHELL = { geometry: new SphereGeometry(1, 32, 20), material: shellMaterial() }
export const BUBBLE_LATTICE = {
  geometry: new EdgesGeometry(new IcosahedronGeometry(0.94, 1)),
  material: new LineBasicMaterial({ color: '#9ff0ff', transparent: true, opacity: 0.45, blending: AdditiveBlending, depthWrite: false }),
}
