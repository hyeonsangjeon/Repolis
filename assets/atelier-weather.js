// Reuse the valley's arched glass and its UVs. The wooden sash sits in front
// of the weather, so the drops stay behind it from every viewing angle.
export function createAtelierWeather(THREE,A,compact,mesh){
  const valley=A.group.getObjectByName('AtelierValley');
  const uniforms={
    picture:{value:valley.material.map},
    seconds:{value:0},
    snow:{value:false}
  };
  const object=mesh(valley.geometry,new THREE.ShaderMaterial({
    uniforms,defines:compact?{COMPACT_WINDOW:1}:{},toneMapped:false,
    vertexShader:`
      varying vec2 pane;
      varying vec2 atlas;
      void main(){
        pane=position.xy;
        atlas=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      uniform sampler2D picture;
      uniform float seconds;
      uniform bool snow;
      varying vec2 pane;
      varying vec2 atlas;

      // Stable per-cell variation, including for the still version.
      vec3 seed(vec2 cell){
        vec3 p=fract(cell.xyx*vec3(.163,.197,.113));
        p+=dot(p,p.zxy+23.1);
        return fract((p.yxz+p.zzy)*p.xyz);
      }
      float flurry(vec2 p,float t){
        p.x+=.23*t;
        float lane=floor(p.x);
        vec3 speed=seed(vec2(lane,2.));
        p.y+=t*(.65+.64*speed.z);
        vec3 s=seed(floor(p));
        vec2 f=fract(p)-.5+.55*(s.xy-.5);
        f.x+=.103*sin(t*1.2+6.28*s.y);
        float r=length(f)/(.044+.068*s.z);
        return (1.-smoothstep(.13,1.,r))*(.46+.54*s.x);
      }
      float snowfall(){
        float flakes=flurry(pane*1.72,seconds);
        #ifndef COMPACT_WINDOW
          flakes+=.65*flurry(pane*2.9+7.3,seconds*1.28);
        #endif
        return min(1.,flakes);
      }
      float drizzle(){
        vec2 cell=vec2((pane.x-.23*pane.y)*3.25,pane.y+seconds*3.3);
        vec3 s=seed(floor(cell));
        vec2 f=fract(cell)-.5+.67*(s.xy-.5);
        return (1.-smoothstep(.0,.074,abs(f.x)))*(1.-smoothstep(.0,.15,abs(f.y)))*s.z;
      }

      // Beads stay briefly pinned to the glass before sliding. The narrow
      // silver streak vanishes above the bead as the glass dries behind it.
      vec3 rain(){
        vec2 p=pane*vec2(2.17,.77);
        vec3 lane=seed(vec2(floor(p.x),11.));
        float t=seconds*(.21+.43*lane.z)+6.28*lane.x;
        p.y+=t-.147*sin(6.28*t);
        vec3 s=seed(floor(p));
        vec2 f=fract(p)-.5+vec2(.57,.22)*(s.xy-.5);
        float radius=.071+.069*s.z;
        vec2 bead=f*vec2(1.,2.03)/radius;
        float drop=1.-smoothstep(.63,1.,length(bead));
        float tail=(1.-smoothstep(0.,.33,f.y))*smoothstep(0.,.055,f.y);
        tail*=1.-smoothstep(.0,.38,abs(bead.x));
        float glint=1.-smoothstep(.0,.65,length(bead-vec2(-.22,.23)));
        float rim=1.-smoothstep(.0,.36,abs(length(bead)-.73));
        float light=.86*glint+.47*rim*max(0.,-bead.y)+.25*tail;
        #ifndef COMPACT_WINDOW
          vec2 mist=pane*4.7;
          vec3 tiny=seed(floor(mist));
          vec2 local=fract(mist)-.5+.55*(tiny.xy-.5);
          light+=.28*tiny.z*(1.-smoothstep(.0,.157,length(local)));
        #endif
        // Limit refraction to the glass cell in the shared atlas.
        float inner=smoothstep(0.,.2,min(4.35-abs(pane.x),min(pane.y-2.,7.62-pane.y)));
        vec3 c=texture2D(picture,atlas-.011*bead*drop*inner).rgb;
        c=c*vec3(.55,.71,.93)+vec3(.007,.017,.04);
        c*=1.-.52*drop;
        return mix(c,vec3(.86,.94,1.),min(1.,light+.39*drizzle()));
      }
      void main(){
        vec3 c;
        if(snow){
          c=texture2D(picture,atlas).rgb*vec3(.78,.91,1.)+vec3(.019,.039,.073);
          c=mix(c,vec3(.95,.98,1.),snowfall());
        }else c=rain();
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `
  }));
  object.name='AtelierWindowWeather';
  object.visible=false;
  A.group.add(object);
  function update(kind,time,reduced){
    object.visible=kind==='snow'||kind==='rain';
    valley.visible=!object.visible;
    uniforms.snow.value=kind==='snow';
    uniforms.seconds.value=reduced?0:time;
  }
  return {object,update};
}
