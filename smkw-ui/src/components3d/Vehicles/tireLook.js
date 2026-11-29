import { Color, Vector3 } from 'three'
import { findWheelMeshes } from './wheelRig'

// Pneus choisis au garage (config/kartParts.js, `look`) sur un véhicule cloné et normalisé :
// - scale : les roues grossissent ou rétrécissent autour de leur centre ;
// - color : la gomme (parties sombres des roues) prend la teinte du pneu ; jantes et chromes
//   (parties claires) restent intacts. Copies des matériaux (le cache GLB reste intact), en
//   gardant la peinture du kart si elle est déjà posée. Renvoie une fonction qui libère les copies.
const TIRE_GLSL = /* glsl */ `
uniform vec3 uTireTint;
vec3 tireTint(vec3 color) {
  float light = dot(color, vec3(0.299, 0.587, 0.114));
  float rubber = 1.0 - smoothstep(0.14, 0.38, light);
  return mix(color, uTireTint * (0.45 + light * 1.6), rubber * 0.9);
}
`
const local = new Vector3()

function tintMaterial(material, color) {
  const copy = material.clone()
  const previous = material.onBeforeCompile
  const uniform = { value: new Color(color) }
  copy.onBeforeCompile = (shader, renderer) => {
    previous?.call(copy, shader, renderer)
    shader.uniforms.uTireTint = uniform
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${TIRE_GLSL}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = tireTint(diffuseColor.rgb);')
  }
  const key = material.customProgramCacheKey?.call(material) ?? ''
  copy.customProgramCacheKey = () => `${key}|tire-tint`
  return copy
}

export function applyTireLook(model, look) {
  if (!look || (look.scale === 1 && !look.color)) return () => {}
  model.updateMatrixWorld(true)
  const copies = []
  for (const wheel of findWheelMeshes(model)) {
    for (const mesh of wheel.meshes) {
      if (look.scale !== 1) {
        mesh.parent.worldToLocal(local.copy(wheel.center))
        mesh.position.sub(local).multiplyScalar(look.scale).add(local)
        mesh.scale.multiplyScalar(look.scale)
      }
      if (!look.color) continue
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      const tinted = list.map((material) => tintMaterial(material, look.color))
      copies.push(...tinted)
      mesh.material = Array.isArray(mesh.material) ? tinted : tinted[0]
    }
  }
  return () => copies.forEach((material) => material.dispose())
}
