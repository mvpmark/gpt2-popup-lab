import * as T from 'three'

// The print and the pop-up use the same geometry, including the current experiment state.
// Trace depth discontinuities after projecting the model, so moving parts retain their edges.
export function inkPass(renderer, low) {
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: low ? 0 : Math.min(4, renderer.capabilities.maxSamples),
    depthTexture: new T.DepthTexture(1, 1),
  })
  target.texture.colorSpace = T.SRGBColorSpace
  const uniforms = {
    colour: { value: target.texture },
    depth: { value: target.depthTexture },
    texel: { value: new T.Vector2() },
    raised: { value: 1 },
  }
  const screen = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
  const painter = new T.ShaderMaterial({
    uniforms,
    depthWrite: false,
    depthTest: false,
    vertexShader: `
      varying vec2 pos;
      void main() { pos=uv; gl_Position=vec4(position.xy,0.,1.); }
    `,
    fragmentShader: `
      uniform sampler2D colour, depth;
      uniform vec2 texel;
      uniform float raised;
      varying vec2 pos;
      float distanceAt(vec2 uv) {
        return .2/(1.-texture2D(depth,uv).r*(1.-.2/80.));
      }
      void main() {
        vec4 pixel=texture2D(colour,pos);
        float z=distanceAt(pos);
        vec2 x=vec2(texel.x,0.), y=vec2(0.,texel.y);
        float grad=max(abs(distanceAt(pos+x)+distanceAt(pos-x)-2.*z),
                       abs(distanceAt(pos+y)+distanceAt(pos-y)-2.*z));
        float ink=smoothstep(.045,.29,grad);
        float edge=1.-smoothstep(75.,79.,z);
        float a=pixel.a;
        vec3 paint=pixel.rgb/max(.001,a);
        if(edge<.5) {
          // Fade cast shadows back into the page as the paper folds shut.
          a*=raised;
        } else {
          float l=dot(paint,vec3(.24,.65,.11));
          float hatch=1.-smoothstep(.08,.28,abs(fract(dot(gl_FragCoord.xy,vec2(.168,.128)))-.5));
          vec3 keyline=vec3(.010,.023,.024);
          vec3 stock=vec3(.97,.899,.757);
          vec3 engraving=mix(keyline,stock,.35+.57*smoothstep(.005,.24,l)+.08*l);
          engraving*=1.-(.09+.37*(1.-smoothstep(.03,.41,l)))*hatch;
          if(l<.038) engraving*=.115;
          paint=mix(engraving,paint*.98+stock*.008,raised);
          paint=mix(paint,keyline,ink*(.97-.34*raised));
        }
        gl_FragColor=vec4(paint,a);
        #include <colorspace_fragment>
        gl_FragColor.rgb*=a;
      }
    `,
  })
  screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), painter))
  return (scene, camera, raised) => {
    const { width, height } = renderer.domElement
    target.setSize(width, height)
    uniforms.texel.value.set(1 / width, 1 / height)
    uniforms.raised.value = raised
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    renderer.render(screen, ortho)
  }
}
