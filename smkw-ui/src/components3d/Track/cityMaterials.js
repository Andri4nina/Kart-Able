import { Color, MeshLambertMaterial } from 'three'

// Façades des immeubles de la ville : couleur du bâtiment (par instance ou unie), fenêtres en
// grille sur les murs (étages de 3,2 m, travées de 2,6 m), certaines allumées ; toits sans
// fenêtres. Aplats calculés dans le shader depuis la position dans le monde (aucune texture).
// Un seul programme pour les immeubles, les blocs sous les toits et les tunnels-immeubles.
export const CITY_TONES = ['#c98f6b', '#9fa8b8', '#d8c9a8', '#7d8aa0', '#b6a089']

const WINDOWS_GLSL = /* glsl */ `
varying vec3 vCityPos;
varying float vCityWall;
vec3 cityFacade(vec3 wall) {
  if (vCityWall < 0.5) return wall * 0.82;
  float floorLine = fract(vCityPos.y / 3.2);
  float bay = fract((vCityPos.x + vCityPos.z) / 2.6);
  float pane = step(0.3, floorLine) * step(floorLine, 0.85) * step(0.2, bay) * step(bay, 0.8);
  float lit = step(0.72, fract(sin(floor(vCityPos.y / 3.2) * 12.9898 + floor((vCityPos.x + vCityPos.z) / 2.6) * 78.233) * 43758.5453));
  vec3 glass = mix(vec3(0.16, 0.22, 0.32), vec3(1.0, 0.86, 0.5), lit);
  return mix(wall, glass, pane * step(1.2, vCityPos.y));
}
`

export function createCityMaterial(color = null) {
  const material = new MeshLambertMaterial({ color: color ?? '#ffffff' })
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = `varying vec3 vCityPos;\nvarying float vCityWall;\n${shader.vertexShader}`.replace(
      '#include <worldpos_vertex>',
      `#include <worldpos_vertex>
      vec4 cityWorld = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        cityWorld = instanceMatrix * cityWorld;
      #endif
      cityWorld = modelMatrix * cityWorld;
      vCityPos = cityWorld.xyz;
      vCityWall = 1.0 - step(0.6, abs(normal.y));`,
    )
    shader.fragmentShader = `${WINDOWS_GLSL}\n${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb = cityFacade(diffuseColor.rgb);',
    )
  }
  material.customProgramCacheKey = () => 'city-facade'
  return material
}

export const toneColor = (tone) => new Color(CITY_TONES[tone % CITY_TONES.length])
