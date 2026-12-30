// Warm ceramic glass and a snow dusting on exposed ledges. A single
// signed byte selects the effect; both use the existing toon draw.
export function kilnPaint(material,evening,snow){
  const prepare=material.onBeforeCompile,base=material.customProgramCacheKey();
  material.customProgramCacheKey=()=>base+'-ceramics';
  material.onBeforeCompile=(sh,renderer)=>{
    prepare.call(material,sh,renderer);
    sh.uniforms.ceramicEvening=evening;
    sh.uniforms.ceramicSnow=snow;
    sh.vertexShader='attribute float glaze;uniform float ceramicEvening,ceramicSnow;varying float vLamp;\n'+
      sh.vertexShader.replace('#include <color_vertex>',`
        #include <color_vertex>
        vLamp=max(0.,glaze)*ceramicEvening;
        vColor.rgb=mix(vColor.rgb,vec3(.87,.923,1.),ceramicSnow*max(0.,-glaze));
      `);
    sh.fragmentShader='varying float vLamp;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=vLamp*vec3(1.42,.72,.215);
      #include <opaque_fragment>
    `);
  };
  return material;
}

// Local coordinates are in model space. Only the glass, the markers on
// the astrolabe and the golden dial pick up the last of the daylight.
export function markGlass(T,geometry,name){
  const {position:p,color:c,normal:n,glaze}=geometry.attributes;
  if(glaze)return;
  const mask=new Int8Array(p.count);
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
    const warm=c.getX(i)>.69&&c.getY(i)>.49;
    let light=0;
    if(warm){
      if(name==='O_Seeds'&&y>2.42)light=y>3.56?.54:1;
      if(name==='O_Dial'){
        if(z>6&&y>1.91)light=1;
        if(z<0&&y>3.12)light=c.getZ(i)>.32?.95:.46;
      }
      if(name==='O_Scope'||name==='O_Alidade')light=.38;
      if(name==='D_Festoon')light=1;
      if(name==='T_Column'&&x<1.65&&y>2.202&&y<2.58)light=1;
    }
    if(!light&&n.getY(i)>.86&&((name==='O_Dial'&&z<0&&y>3.18)||
      (name==='O_Seeds'&&y>1&&y<1.58)))light=-.88;
    mask[i]=Math.round(127*light);
  }
  geometry.setAttribute('glaze',new T.BufferAttribute(mask,1,true));
}

// A whole group of lamps shares a single camera-facing glow batch. The
// anchors never move. The lens and depth buffer still occlude distant lamps.
export function lampHalos(T,anchors,evening,texture){
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(anchors,3));
  const material=new T.PointsMaterial({color:0xffa03d,size:4.75,map:texture,
    depthWrite:false,transparent:true,blending:T.AdditiveBlending,fog:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.ceramicEvening=evening;
    shader.vertexShader='varying float vGlow;uniform float ceramicEvening;\n'+shader.vertexShader.replace(
      '#include <project_vertex>',`
      #include <project_vertex>
      vGlow=ceramicEvening*.56*smoothstep(1.,4.,-mvPosition.z)*(1.-smoothstep(25.,64.,-mvPosition.z));
      mvPosition.z+=.44;
      gl_Position=projectionMatrix*mvPosition;`);
    shader.fragmentShader='varying float vGlow;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`diffuseColor.a*=vGlow;
      #include <opaque_fragment>`);
  };
  const glow=new T.Points(geometry,material);
  glow.name='Ceramic lantern halos';
  return glow;
}
