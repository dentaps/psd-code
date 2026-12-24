---
name: designer-rendering
description: Make real-time 3D look real, three.js first, one named light or surface effect at a time. Use when a scene looks flat, plastic or fake, or when someone asks for realistic materials, lighting, water, shadows or rendering.
---

# Designer rendering

"Make it realistic" is not an instruction. Name the missing light or surface effect, add only that one, look, then pick the next.

Whether to use 3D, the scene type, loading, budgets and fallbacks are in `../designer-atelier/references/effects-3d.md`.

## Before any effect
- Read the installed three.js version and renderer: classic `WebGLRenderer`, or `WebGPURenderer` with node materials (TSL). Names below were checked on r188.
- Colour textures are sRGB; normal, roughness, AO and other data textures stay linear.
- Real-world scale, and an environment map (`PMREMGenerator` with `RoomEnvironment` or an HDR photo).
- Without these no effect looks real.

## Loop
1. Put a real photo of the subject beside the render and name the biggest difference.
2. Apply the one effect below that causes it.
3. Capture before and after from the same camera. No visible gain: remove it.
4. Measure frame time on the target device; at 60 fps a frame has 16.7 ms.

Cap the pixel ratio, give phones a lighter tier, show a still image without WebGL, and stop drifting motion under reduced motion.

## 1. Surface
**Procedural noise**
- Fixes dead-flat colour. Missing when a large face is one exact value.
- TSL `mx_noise_float`, `mx_fractal_noise_float`; classic: bake a tileable texture.
- Start: colour varied by 3-8%, at two scales. Cost: low. Stand-in: painted texture.
- Overuse: blotches that read as dirt.

**Normal detail**
- Fixes missing relief. Missing when grazing light shows no grain.
- `normalMap` or `bumpMap`; TSL `normalMap()`, `bumpMap()`.
- Start: `normalScale` 0.3-0.8. Cost: low. Stand-in: small bump map.
- Overuse: deep bumps with a perfectly smooth outline.

**Roughness variation**
- Fixes uniform plastic shine. Missing when wet and dry, or worn and new, reflect alike.
- `roughnessMap`, or `roughnessNode` in TSL.
- Start: vary by 0.15-0.3 around the material value. Cost: low. Stand-in: one map reused.
- Overuse: random patches with no physical cause.

## 2. Light
**Ambient occlusion**
- Fixes floating objects. Missing when corners and contact points are as bright as open faces.
- Bake to `aoMap`. Screen space: node renderer `ao()` from `three/addons/tsl/display/GTAONode.js`; `GTAOPass` for the classic composer ends at r187.
- Start: radius near a tenth of the object. Cost: medium to high. Stand-in: baked map or contact blob.
- Overuse: dark halos and dirty-looking edges.

**Soft shadows**
- Fixes pasted-on look. Missing when no shadow ties object to floor, or the edge is razor sharp.
- One main light: `PCFShadowMap` with `shadow.radius`, or `VSMShadowMap`. `PCFSoftShadowMap` is deprecated since r186.
- Start: 1024 map, shadow camera fitted tightly. Cost: medium. Stand-in: blurred contact shadow (example `webgl_shadow_contact`).
- Overuse: several competing shadows, or blur so wide the contact disappears.

**Subsurface scattering**
- Fixes hard, painted skin, wax, leaves or thin cloth. Missing when backlight stops dead at a thin part.
- Node renderer: `MeshSSSNodeMaterial` with `thicknessColorNode` set (example `webgpu_materials_sss`). Classic: custom shader.
- Needs a light behind and a thickness value; a brighter centre is not scattering.
- Start: thickness texture, warm tint at low strength. Cost: medium. Stand-in: emissive from an inverted thickness map.
- Overuse: everything glows like gummy.

## 3. Water and edges
**Planar reflection**
- Fixes dead floors and water. Missing when a wet or polished plane ignores what stands on it.
- Classic: `Water`, or `Reflector`, a plain mirror that needs its own `shader` for ripples or wet patches. Node: TSL `reflector()`.
- Start: half-resolution target, distorted by a normal map. Cost: high, the scene draws again. Stand-in: environment map.
- Overuse: a perfect mirror on rough material.
- Wet ground: from one mask, make wet darker, smoother and more reflective than dry, with a crisp edge.
- Water only reads with something bright to reflect in it.
- Hide where the floor ends: a large plane, fog or a backdrop.

**Caustics**
- Fixes empty light under water or glass. Missing when a pool floor is evenly lit.
- Official example `webgpu_caustics` (node renderer). Classic: custom shader, or a scrolling texture added to the light.
- Start: low intensity, slow drift. Cost: high if computed; low as texture.
- Overuse: a bright net over dry surfaces.

**Fresnel edge light**
- Fixes cut-out silhouettes and water that looks opaque from every angle. Missing when grazing angles reflect no more than head-on ones.
- `MeshPhysicalMaterial` already does this through `ior` and the environment; add a custom rim term only for stylised work.
- Start: `ior` 1.33 water, 1.5 glass. Cost: low. Stand-in: brighter environment behind.
- Overuse: a neon outline on every object.

## 4. Finish
**Fog with depth**
- Fixes no sense of distance. Missing when far and near share the same contrast.
- `scene.fog` with `FogExp2`; TSL `rangeFogFactor`, `densityFogFactor`, `exponentialHeightFogFactor`.
- Distance fog is not volumetric light; shafts need a volume march (example `webgpu_volume_lighting`).
- Start: barely visible at the subject. Cost: low (fog), high (volume). Stand-in: background gradient.
- Overuse: grey soup that hides the work.

**Bloom**
- Fixes light sources that look like white paint. Missing when a lamp has no spill.
- Classic: `UnrealBloomPass` then `OutputPass`. Node: `bloom()` from `three/addons/tsl/display/BloomNode.js`.
- Only real emitters bloom: emissive values with a high threshold, or selective bloom.
- Start: strength 0.3, radius 0.3, threshold 0.9. Cost: medium. Stand-in: glow sprite.
- Overuse: the whole frame hazy.

**Tone mapping**
- Fixes clipped highlights. Missing when bright areas turn flat white.
- `renderer.toneMapping`: `ACESFilmicToneMapping` (contrasty, shifts strong colours), `AgXToneMapping` (softer highlights), `NeutralToneMapping` (keeps product colours). With a composer, `OutputPass` applies it.
- Start: exposure 1.0, then compare all three. Cost: negligible.
- Overuse: crushed darks, or an exposure push that washes brand colours.

## Stylised work
Same list; take only what the style needs, and skip physical accuracy on purpose.
