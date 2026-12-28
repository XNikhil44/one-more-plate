import * as T from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'

const vertexShader = `
varying vec2 uv0;
void main(){uv0=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
`
const fogShader = `
#include <packing>
varying vec2 uv0;
uniform mat4 invP,world,sunMatrix;
uniform sampler2D depthMap,shadowTex;
uniform float clock;
uniform vec3 taxi;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00583))));}
float beam(vec3 v){
 float l=length(v);
 return smoothstep(.923,.983,dot(v/max(.0001,l),normalize(vec3(-1.,-.102,0.))))*(1.-smoothstep(1.,12.,l))/(1.+.072*l*l);
}
void main(){
 float d=texture2D(depthMap,uv0).x;
 vec4 view=invP*vec4(uv0*2.-1.,2.*d-1.,1.);
 vec3 ray=mat3(world)*(view.xyz/view.w);
 float stepSize=min(length(ray),35.)/30.;
 vec3 dir=normalize(ray);
 vec3 p=world[3].xyz+dir*stepSize*hash(gl_FragCoord.xy);
 float glare=pow(max(0.,dot(dir,normalize(vec3(.258,.176,-.966)))),5.);
 vec3 total=vec3(0.);
 for(int i=0;i<30;i++){
   float densityNoise=.68+.32*sin(p.x*1.7+p.z+clock*.2)*sin(p.z*.67-p.x*.42-clock*.14);
   float mist=densityNoise*(.18+.82*exp(-max(0.,p.y)*.84))*(1.+.56*smoothstep(4.,10.,abs(p.x)));
   vec3 st=(sunMatrix*vec4(p,1.)).xyz;
   float sun=step(st.z-.00055,unpackRGBAToDepth(texture2D(shadowTex,st.xy)));
   float lamp=beam(p-taxi-vec3(-2.2,.64,.6))+beam(p-taxi-vec3(-2.2,.64,-.6));
   total+=stepSize*mist*(vec3(.0012,.0018,.0031)+vec3(1.,.63,.32)*(.075*lamp+sun*(.0013+.005*glare)));
   p+=dir*stepSize;
 }
 gl_FragColor=vec4(min(total,vec3(.127)),1.);
}`
const gradeShader = `
varying vec2 uv0;
uniform sampler2D tDiffuse, shafts;
uniform vec2 pixel;
uniform float clock, outdoor;
vec3 roll(vec3 x){
 x=max(vec3(0.),x);
 vec3 curve=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);
 return mix(x,curve,smoothstep(.12,1.,x));
}
void main(){
 vec2 p=uv0-.5;
 vec3 x=texture2D(tDiffuse,uv0).rgb;
 vec3 hot=vec3(0.);
 vec3 fog=vec3(0.);
 for(int i=0;i<8;i++){
  float a=float(i)*2.39996;
  vec2 off=vec2(cos(a),sin(a))*pixel;
  hot+=max(texture2D(tDiffuse,uv0+off*(3.+float(i))).rgb-.8,0.);
  if(outdoor>.5)fog+=texture2D(shafts,uv0+off*1.65).rgb;
 }
 vec3 c=roll(x+fog*.125)+.012*min(hot,vec3(4.));
 float light=smoothstep(.026,.62,dot(c,vec3(.21,.72,.07)));
 c*=mix(vec3(.95,.997,1.058),vec3(1.034,1.01,.966),light);
 c*=1.-.32*dot(p,p);
 vec2 shift=p*dot(p,p)*pixel*2.;
 c.rb+=.28*(vec2(texture2D(tDiffuse,uv0+shift).r,texture2D(tDiffuse,uv0-shift).b)-x.rb);
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))+clock*13.1))-.5;
 gl_FragColor=vec4(max(vec3(0.),c+grain*.011*sqrt(max(c,vec3(.005)))),1.);
}`

class GeometryAO extends GTAOPass {
  setSize(w, h) {
    super.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
  }
  _overrideVisibility() {
    super._overrideVisibility()
    this.scene.traverse((o) => {
      if (
        o.visible &&
        (o.isSprite || o.isReflector || o.material?.transparent)
      ) {
        this._visibilityCache.push(o)
        o.visible = false
      }
    })
  }
}
export function filmStack(renderer, cam, exterior) {
  const composer = new EffectComposer(renderer)
  const draw = new RenderPass(exterior.scene, cam)
  const ao = new GeometryAO(
    exterior.scene,
    cam,
    256,
    256,
    undefined,
    { radius: 1.45, samples: 9, thickness: 0.48 },
    { samples: 5, radius: 4 },
  )
  ao.blendIntensity = 0.43
  ao.gtaoMaterial.fragmentShader = ao.gtaoMaterial.fragmentShader.replace(
    'gl_FragColor = FRAGMENT_OUTPUT;',
    `
   ao=mix(ao,1.,smoothstep(22.,31.,-viewPos.z));
   gl_FragColor=FRAGMENT_OUTPUT;`,
  )
  // Suppress denoiser bleed onto the distant sky at silhouette boundaries.
  ao.blendMaterial.uniforms.surfaceDepth = { value: ao.depthTexture }
  ao.blendMaterial.fragmentShader =
    'uniform sampler2D surfaceDepth;\n' +
    ao.blendMaterial.fragmentShader.replace(
      'void main() {',
      'void main() { if(texture2D(surfaceDepth,vUv).r>=.99999)discard;',
    )
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: false,
  })
  const { sun, car } = exterior
  const uniforms = {
    invP: { value: cam.projectionMatrixInverse },
    world: { value: cam.matrixWorld },
    clock: { value: 0 },
    taxi: { value: new T.Vector3() },
    depthMap: { value: ao.depthTexture },
    shadowTex: { value: null },
    sunMatrix: { value: sun.shadow.matrix },
  }
  const shafts = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader: fogShader,
      depthTest: false,
      depthWrite: false,
    }),
  )
  const grade = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      pixel: { value: new T.Vector2() },
      clock: { value: 0 },
      outdoor: { value: 0 },
      shafts: { value: null },
    },
    vertexShader,
    fragmentShader: gradeShader,
  })
  grade.uniforms.shafts.value = target.texture
  const mist = {
    enabled: true,
    needsSwap: false,
    setSize(w, h) {
      target.setSize(Math.ceil(w / 2), Math.ceil(h / 2))
      grade.uniforms.pixel.value.set(1 / w, 1 / h)
    },
    render(r) {
      uniforms.shadowTex.value = sun.shadow.map?.texture
      if (!uniforms.shadowTex.value) return
      if (car.visible) uniforms.taxi.value.copy(car.position)
      else uniforms.taxi.value.setScalar(-100)
      r.setRenderTarget(target)
      shafts.render(r)
    },
  }
  composer.addPass(draw)
  composer.addPass(ao)
  composer.addPass(mist)
  composer.addPass(grade)
  composer.addPass(new OutputPass())
  const size = new T.Vector2()
  const base = draw.render.bind(draw)
  let through
  draw.render = (...args) => {
    base(...args)
    through?.()
  }
  return (scene, t, otherSide) => {
    const c = renderer.domElement
    if (c.width !== size.x || c.height !== size.y) {
      size.set(c.width, c.height)
      composer.setSize(size.x, size.y)
    }
    through = otherSide
    draw.scene = ao.scene = scene
    ao.enabled = !through
    mist.enabled = ao.enabled && scene === exterior.scene
    grade.uniforms.outdoor.value = mist.enabled ? 1 : 0
    grade.uniforms.clock.value = uniforms.clock.value = t
    composer.render()
  }
}
